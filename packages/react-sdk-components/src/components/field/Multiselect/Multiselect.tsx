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
    // Read columnsFormatter from raw (unresolved) metadata to get field property paths
    // (e.g. "@P .pyLabel") instead of resolved data values (e.g. "New Complex Fields").
    // This matches Constellation's approach: pConn.getRawMetadata()?.config?.columnsFormatter
    const columnsFormatter = (getPConnect().getRawMetadata()?.config as any)?.columnsFormatter;
    const secondaryFieldsFromFormatter = columnsFormatter
      ? columnsFormatter
          .map(item => {
            const property = item?.config?.value;
            if (typeof property === 'string') {
              if (property.startsWith('@USER ')) return property.substring(6);
              if (property.startsWith('@P ')) return property.substring(3);
              return property;
            }
            return undefined;
          })
          .filter(Boolean)
      : undefined;
    const updatedSecondaryFields = secondaryFieldsFromFormatter || secondaryFields;
    if (updatedSecondaryFields) {
      secondaryColumns = updatedSecondaryFields.map(secondaryField => ({
        value: typeof secondaryField === 'string' ? secondaryField : undefined,
        display: 'true',
        secondary: 'true',
        useForSearch: 'true'
      }));
      secondaryColumns = secondaryColumns.filter(col => col.value);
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
  const getCaseListBasedOnParamsDebounced: any = useRef(null);
  const pConn = getPConnect();
  const contextName = pConn.getContextName();
  const listActions = pConn.getListActions();
  const actions = pConn.getActionsApi();
  const helperTextToDisplay = validatemessage || helperText;
  const dataApiObj: any = useRef(null);

  // main search function trigger
  const getCaseListBasedOnParams = async (searchText, group, selectedRows, currentItemsTree, isTriggeredFromSearch = false) => {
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
    if (referenceList && referenceList.length > 0) {
      selectedRows = await listActions.getSelectedRows(true);
      selectedRows =
        selectedRows &&
        selectedRows.map(item => {
          const id = item[selectionKey.startsWith('.') ? selectionKey.substring(1) : selectionKey];
          let primary = item[primaryField.startsWith('.') ? primaryField.substring(1) : primaryField];
          if (primary === undefined) {
            primary = res.find(r => r.id === id)?.primary;
          }
          return { id, primary, selected: true };
        });
      setSelectedItems(selectedRows);
    }
  };

  useEffect(() => {
    pConn.setStateProps({ selectionList });
    if (referenceList && referenceList.length > 0) {
      pConn.setReferenceList(selectionList);
    }
  }, [pConn]);

  useEffect(() => {
    getCaseListBasedOnParamsDebounced.current = debounce(500, getCaseListBasedOnParams);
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
        })
        .catch(e => {
          console.error(e);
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

  const updateReduxAndValidate = useCallback(
    updatedItems => {
      let assocProp = pConn.getStateProps().value;
      if (referenceList) {
        assocProp = pConn.getStateProps().selectionList;
      }
      const propValue = setValuesToPropertyList(inputValue, assocProp, updatedItems, dataConfig.columns, actions, !referenceList);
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
