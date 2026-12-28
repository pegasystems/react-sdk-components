# [26.1.11](https://github.com/pegasystems/react-sdk-components/tree/release/26.1.11)

## Non Breaking changes

### **Bug fixes**

*   **Fixed `Multiselect` not seeding default page instructions for rows already selected on mount. `selectionList` is now set in state props before setting the reference list.**
    * Github: [PR-708](https://github.com/pegasystems/react-sdk-components/pull/708)

*   **Fixed required `Multiselect` validation not appearing after the last selected item is removed. Selection changes now trigger validation and display the field-level message.**
    * Github: [PR-709](https://github.com/pegasystems/react-sdk-components/pull/709)

*   **Fixed `FieldGroupTemplate` not including the list's `uniqueField` in default page instructions. New rows now receive a unique UUID.**
    * Github: [PR-708](https://github.com/pegasystems/react-sdk-components/pull/708)

*   **Fixed screen readers not announcing the `RadioButtons` group label. The field now renders as a `fieldset` labelled by its visible label, replacing the `radiogroup` role.**
    * Github: [PR-734](https://github.com/pegasystems/react-sdk-components/pull/734)

*   **Fixed `Assignment` remounting the form when navigating between steps in a multi-step form, which ran mount-time side effects twice (for example, duplicate `Multiselect` page instructions). Navigation and action buttons are now read from the store on every render, and `MultiStep` renders the current step's `AssignmentCard` once in a fixed position.**
    * Github: [PR-735](https://github.com/pegasystems/react-sdk-components/pull/735)
