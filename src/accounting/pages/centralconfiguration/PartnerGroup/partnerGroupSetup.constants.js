export const FIELD_COL = 'col-12 col-md-6';

export const EMPTY_VALUES = {
  name: '',
  partnerType: '',
  parentGroupId: null
};

export const PARTNER_GROUP_LIST_HEADINGS = [
  { label: 'Name', className: '', key: 'name' },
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
 */
export const getPartnerGroupInfoFields = ({
  partnerTypeOptions = [],
  parentGroupOptions = [],
  excludeGroupId
}) => [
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
    isClearable: true
  },
  {
    label: 'Parent Group',
    name: 'parentGroupId',
    type: 'searchableDropdown',
    // Only meaningful in update mode - a group can't be its own parent.
    options: parentGroupOptions.filter((opt) => opt?.id !== excludeGroupId),
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select Parent Group',
    isClearable: true
  }
];
