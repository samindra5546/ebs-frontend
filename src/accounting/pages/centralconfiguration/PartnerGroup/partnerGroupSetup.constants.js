export const FIELD_COL = 'col-12 col-md-6';

export const EMPTY_VALUES = {
  name: '',
  groupCode: '',
  partnerType: '',
  parentGroupId: null
};

export const PARTNER_GROUP_LIST_HEADINGS = [
  { label: 'Name', className: '', key: 'name' },
  { label: 'Group Code', className: '', key: 'groupCode' },
  { label: 'Partner Type', className: '', key: 'partnerTypeName' },
  { label: 'Parent Group', className: '', key: 'parentGroupName' }
];

// Takes no options: both filters are free text, so nothing to feed in.
export const PARTNER_GROUP_SEARCH_FIELDS = [
  {
    label: 'Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter Name'
  },
  {
    label: 'Partner Group',
    name: 'parentGroupName',
    type: 'text',
    placeholder: 'Group Name'
  }
];

/**
 * @param {Array} partnerTypeOptions  - GetDropdownForReconGLFor, `{ id, name }`
 * @param {Array} parentGroupOptions  - PartnerGroup/DropdownForPartnerGroup
 * @param {string} excludeGroupId     - the record being edited; a group can't be
 *                                      its own parent
 * @param {Function} onPartnerTypeChange - fires on user selection only, so the
 *                                      page can clear the now-invalid parent
 * @param {boolean} hasPartnerType    - a type is selected, so parents can load
 */
export const getPartnerGroupInfoFields = ({
  partnerTypeOptions = [],
  parentGroupOptions = [],
  excludeGroupId,
  onPartnerTypeChange = () => {},
  hasPartnerType = false
}) => [
  {
    label: 'Group Code',
    name: 'groupCode',
    type: 'text',
    placeholder: 'Enter Group Code',
    required: true
  },
  {
    label: 'Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter Name',
    required: true
  },

  {
    label: 'Partner Type',
    name: 'partnerType',
    type: 'searchableDropdown',
    options: partnerTypeOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Partner Type',
    required: true,
    isClearable: true,
    // Drives which parent groups are offered - see the page's
    // handlePartnerTypeChange.
    onChangeHandler: onPartnerTypeChange
  },
  {
    label: 'Parent Group',
    name: 'parentGroupId',
    type: 'searchableDropdown',
    // Only meaningful in update mode - a group can't be its own parent.
    options: parentGroupOptions.filter((opt) => opt?.id !== excludeGroupId),
    // The candidate list is scoped by Partner Type, so there is nothing to
    // choose from until one is picked. Locked rather than left empty, which
    // would read as "no groups exist".
    readOnly: !hasPartnerType,
    placeholder: hasPartnerType
      ? 'Select Parent Group'
      : 'Select a Partner Type first',
    labelKey: 'name',
    valueKey: 'id',
    isClearable: true
  }
];
