import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Autocomplete, TextField } from '@mui/material';
import { doSearch, getDisplayFieldsMetaData, useDeepMemo, preProcessColumns, getGroupDataForItemsTree, setValuesToPropertyList } from './utils';
import { insertInstruction, deleteInstruction, updateNewInstuctions } from '../../helpers/instructions-utils';
import { debounce } from 'throttle-debounce';

export default function Multiselect(props) {
  const {
    getPConnect,
    label,
    placeholder,
    referenceList,
    selectionKey,
    primaryField,
    initialCaseClass,
    showSecondaryInSearchOnly = false,
    listType = '',
    isGroupData = false,
    referenceType,
    secondaryFields,
    groupDataSource = [],
    parameters = {},
    matchPosition = 'contains',
    maxResultsDisplay,
    groupColumnsConfig = [{}],
    selectionList,
    value,
    required = false,
    validatemessage = '',
    status = '',
    helperText = ''
  } = props;
  let { datasource = [], columns = [{}] } = props;

  if (referenceList.length > 0) {
    datasource = referenceList;
    columns = [
      {
        value: primaryField,
        display: 'true',
        useForSearch: true,
        primary: 'true'
      },
      {
        value: selectionKey,
        setProperty: selectionKey,
        key: 'true'
      }
    ];
    let secondaryColumns: any = [];
    if (secondaryFields) {
      secondaryColumns = secondaryFields.map(secondaryField => ({
        value: secondaryField,
        display: 'true',
        secondary: 'true',
        useForSearch: 'true'
      }));
    } else {
      secondaryColumns = [
        {
          value: selectionKey,
          display: 'true',
          secondary: 'true',
          useForSearch: 'true'
        }
      ];
    }
    if (referenceType === 'Case') {
      columns = [...columns, ...secondaryColumns];
    }
  }
  const [inputValue, setInputValue] = useState(value);
  const [selectedItems, setSelectedItems] = useState([]);

  const dataConfig = useDeepMemo(() => {
    return {
      dataSource: datasource,
      groupDataSource,
      isGroupData,
      showSecondaryInSearchOnly,
      parameters,
      matchPosition,
      listType,
      // Scope the cached DataApi instance to the current context. Without this, Core persists the instance
      // across contexts and, once the original context is destroyed (e.g. assignment cancelled),
      // fetchData() on the reused instance resolves with empty data.
      cacheLifeSpan: 'form',
      maxResultsDisplay: maxResultsDisplay || '100',
      columns: preProcessColumns(columns),
      groupColumnsConfig: preProcessColumns(groupColumnsConfig)
    };
  }, [
    datasource,
    groupDataSource,
    isGroupData,
    showSecondaryInSearchOnly,
    parameters,
    matchPosition,
    listType,
    maxResultsDisplay,
    columns,
    groupColumnsConfig
  ]);
  const groupsDisplayFieldMeta = useMemo(
    () => (listType !== 'associated' ? getDisplayFieldsMetaData(dataConfig.groupColumnsConfig) : null),
    [dataConfig.groupColumnsConfig]
  );

  const itemsTreeBaseData = getGroupDataForItemsTree(groupDataSource, groupsDisplayFieldMeta, showSecondaryInSearchOnly) || [];

  const [itemsTree, setItemsTree] = useState(
    isGroupData ? getGroupDataForItemsTree(groupDataSource, groupsDisplayFieldMeta, showSecondaryInSearchOnly) : []
  );

  const displayFieldMeta = listType !== 'associated' ? getDisplayFieldsMetaData(dataConfig.columns) : null;
  const getCaseListBasedOnParamsDebounced: any = useRef();
  const pConn = getPConnect();
  const contextName = pConn.getContextName();
  const listActions = pConn.getListActions();
  const actions = pConn.getActionsApi();
  const helperTextToDisplay = validatemessage || helperText;
  const dataApiObj: any = useRef();

  // main search function trigger
  const getCaseListBasedOnParams = async (searchText, group, selectedRows, currentItemsTree, isTriggeredFromSearch = false) => {
    if (referenceList && referenceList.length > 0) {
      selectedRows = await listActions.getSelectedRows(true);

      selectedRows =
        selectedRows &&
        selectedRows.map(item => {
          return {
            id: item[selectionKey.startsWith('.') ? selectionKey.substring(1) : selectionKey],
            primary: item[primaryField.startsWith('.') ? primaryField.substring(1) : primaryField]
          };
        });
      setSelectedItems(selectedRows);
    }

    // if items tree is null or text search is triggered then always should use fresh data object, we use the original object
    const initalItemsTree = isTriggeredFromSearch || !currentItemsTree ? [...itemsTreeBaseData] : [...currentItemsTree];
    const res = await doSearch(
      searchText,
      group,
      initialCaseClass,
      displayFieldMeta,
      dataApiObj.current,
      initalItemsTree,
      isGroupData,
      showSecondaryInSearchOnly,
      selectedRows || []
    );
    setItemsTree(res);
  };

  useEffect(() => {
    pConn.setStateProps({ selectionList });
    if (referenceList && referenceList.length > 0) {
      pConn.setReferenceList(selectionList);
    }
  }, [pConn]);

  useEffect(() => {
    getCaseListBasedOnParamsDebounced.current = debounce(500, getCaseListBasedOnParams);
    // Seed default page instructions for already-selected rows (keyed by the list's self-referenced datasource params, e.g. pyID), matching Constellation
    if (referenceList?.length > 0) {
      updateNewInstuctions(pConn, selectionList);
    }
  }, []);

  useEffect(() => {
    if (listType !== 'associated') {
      PCore.getDataApi()
        ?.init(dataConfig, contextName)
        .then(dataObj => {
          dataApiObj.current = dataObj;
          if (!isGroupData) {
            getCaseListBasedOnParamsDebounced.current(inputValue ?? '', '', [...selectedItems], [...itemsTree]);
          }
        });
    }
  }, [dataConfig, listType, dataConfig.columns, inputValue, dataConfig.groupColumnsConfig, showSecondaryInSearchOnly]);

  const onSearchHandler = ev => {
    const searchText = ev.target.value;
    setInputValue(searchText);
    getCaseListBasedOnParamsDebounced.current(searchText, '', [...selectedItems], [...itemsTree], true);
  };

  const setSelectedItemsForReferenceList = useCallback(
    item => {
      // Clear error messages if any
      const propName = pConn.getStateProps().selectionList;
      pConn.clearErrorMessages({
        property: propName
      });
      const { selected } = item;
      if (selected) {
        insertInstruction(pConn, selectionList, selectionKey, primaryField, item);
      } else {
        deleteInstruction(pConn, selectionList, selectionKey, item);
      }
    },
    [pConn, primaryField, selectionKey, selectionList]
  );

  // function to add items to redux every time the selected list changes
  const updateReduxAndValidate = useCallback(
    updatedItems => {
      let assocProp = pConn.getStateProps().value;
      if (referenceList) {
        assocProp = pConn.getStateProps().selectionList;
      }
      let propValue = '';
      propValue = setValuesToPropertyList(
        inputValue,
        assocProp,
        updatedItems,
        dataConfig.columns,
        actions,
        !referenceList // Skipped adding properties to redux when display is combobox
      );

      // Trigger field change so that validation will be triggered
      actions.triggerFieldChange(assocProp, propValue);
    },
    [actions, dataConfig.columns, inputValue, pConn, referenceList]
  );

  const handleChange = (event, newSelectedValues) => {
    let clickedItem;
    let updatedItems: any = [];
    if (newSelectedValues && newSelectedValues.length > 0) {
      updatedItems = newSelectedValues.map(ele => {
        ele.selected = true;
        return ele;
      });
    }
    if (newSelectedValues.length > selectedItems.length) {
      clickedItem = newSelectedValues.filter(item => !selectedItems.some((ele: any) => ele.id === item.id));
    } else {
      clickedItem = selectedItems.filter((item: any) => !newSelectedValues.some((ele: any) => ele.id === item.id));
      clickedItem[0].selected = false;
    }
    itemsTree.forEach(ele => {
      ele.selected = !!updatedItems.find(item => item.id === ele.id);
    });

    setSelectedItems(updatedItems);
    setItemsTree(itemsTree);

    setInputValue('');

    // if this is a referenceList case
    if (referenceList) setSelectedItemsForReferenceList(clickedItem[0]);

    updateReduxAndValidate(updatedItems);
  };

  return (
    <Autocomplete
      multiple
      fullWidth
      options={itemsTree}
      disableCloseOnSelect
      isOptionEqualToValue={(option: any, val: any) => option?.id === val?.id}
      // getOptionSelected={(option: any, val: any) => option?.primary === val?.primary}
      getOptionLabel={(option: any) => option?.primary}
      onChange={handleChange}
      value={selectedItems}
      // renderOption={(_props, option: any, { selected }) => (
      //   <>
      //     <Checkbox icon={icon} checkedIcon={checkedIcon} style={{ marginRight: 8 }} checked={selected} />
      //     {option.primary}
      //   </>
      // )}
      renderInput={params => (
        <TextField
          {...params}
          variant='outlined'
          fullWidth
          label={label}
          placeholder={placeholder}
          size='small'
          required={required}
          error={status === 'error'}
          helperText={helperTextToDisplay}
          onChange={onSearchHandler}
        />
      )}
    />
  );
}
