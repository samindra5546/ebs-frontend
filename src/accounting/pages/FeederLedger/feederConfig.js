// --- @accounting module ---
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import { reconGlTypes } from '@accounting/utils/constants';

/**
 * Recon-GL "for" id - a feeder is just another recon GL party type, alongside
 * Vendor/Customer/Employee. Used as `API.SP_CODE_DD`'s `reconGLFor` query param
 * so both feeder screens list only the Chart of Accounts a feeder may map to.
 */
export const FEEDER_RECON_GL_FOR = reconGlTypes.Feeder;

export const FEEDER_CODE_MAX_LENGTH = 50;
export const FEEDER_NAME_MAX_LENGTH = 150;

/** Blank form state - also the shape submitted to the Add endpoint. */
export const feederInitialValues = {
  groupId: '',
  feederCode: '',
  feederName: '',
  reconGlIds: []
};

/**
 * The recon-GL map travels under a different key depending on which endpoint
 * produced the record, so every known spelling is tried before giving up.
 * Same defensive read as `employeeConfig.js`.
 */
const readReconGlMaps = (feeder = {}) =>
  feeder?.feederMaps ?? feeder?.feederReconGlMaps ?? feeder?.reconGls ?? [];

export const mapReconGlsToOptions = (feeder = {}) =>
  readReconGlMaps(feeder).map((item) => ({
    label: item?.reconGlName ?? item?.name ?? '',
    value: item?.reconGlId ?? item?.id
  }));

/** Same maps, shaped for the read-only table in the view modal. */
export const mapReconGlsToRows = (feeder = {}) =>
  readReconGlMaps(feeder).map((item) => ({
    no: item?.reconGlNo ?? item?.code ?? '',
    name: item?.reconGlName ?? item?.name ?? ''
  }));

/**
 * The view modal's label/value grid.
 *
 * Only the two fields a feeder actually carries - the GetAll row is
 * `{ id, feederCode, feederName, feederMaps }` and nothing else, so unlike
 * Employee there is no date or status row to render.
 */
export const FEEDER_DETAIL_ROWS = [
  { label: 'Group', key: 'groupName' },
  { label: 'Feeder Code', key: 'feederCode' },
  { label: 'Feeder Name', key: 'feederName' }
];

/** API record -> RHF values. */
export const toFeederFormValues = (feeder = {}) => ({
  groupId: feeder?.groupId?.toString() ?? '',
  feederCode: feeder?.feederCode ?? '',
  feederName: feeder?.feederName ?? '',
  reconGlIds: mapReconGlsToOptions(feeder)
});

/**
 * RHF values -> Add/Update payload.
 *
 * `withoutEmptyValues` drops an empty `reconGlIds` rather than sending `[]`,
 * matching Employee - an absent key reads as "nothing to map" on this contract,
 * where an empty array could be read as "clear the existing mapping".
 */
export const toFeederPayload = (data = {}) =>
  withoutEmptyValues({
    groupId: data?.groupId || null,
    feederCode: data?.feederCode?.trim(),
    feederName: data?.feederName?.trim(),
    reconGlIds: (data?.reconGlIds ?? []).map((item) => item?.value)
  });

// ------------------------------ feeder list ------------------------------

export const buildFeederColumns = ({ page, size }) => [
  {
    header: 'SL',
    accessorKey: 'sl',
    size: 50,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  { header: 'Group', accessorKey: 'groupName', filterFn: 'customFilter' },
  {
    header: 'Group Code',
    accessorKey: 'groupCode',
    filterFn: 'customFilter'
  },
  {
    header: 'Feeder Code',
    accessorKey: 'feederCode',
    filterFn: 'customFilter'
  },
  {
    header: 'Feeder Name',
    accessorKey: 'feederName',
    filterFn: 'customFilter'
  }
];

const THIRD = 'col-12 col-md-4';

export const buildFeederFormSections = ({
  reconGlOptions = [],
  groupOptions = [],
  onCreateGroup,
  onCreateAndEditGroup
}) => [
  {
    id: 1,
    name: 'feederInfo',
    title: 'Feeder Information',
    fields: [
      {
        label: 'Group',
        name: 'groupId',
        type: 'creatableSearchableDropdown',
        placeholder: 'Select or create a Group',
        options: groupOptions,
        onCreateOption: onCreateGroup,
        onCreateAndEdit: onCreateAndEditGroup,
        required: true,
        col: THIRD
      },
      {
        label: 'Feeder Code',
        name: 'feederCode',
        type: 'text',
        placeholder: 'Enter Feeder Code',
        required: true,
        maxLength: FEEDER_CODE_MAX_LENGTH,
        col: THIRD
      },
      {
        label: 'Feeder Name',
        name: 'feederName',
        type: 'text',
        placeholder: 'Enter Feeder Name',
        required: true,
        maxLength: FEEDER_NAME_MAX_LENGTH,
        col: THIRD
      },
      {
        label: 'Recon GL',
        name: 'reconGlIds',
        type: 'searchableMultiselectDropdown',
        options: reconGlOptions,
        col: 'col-12'
      }
    ]
  }
];

/** Filter panel fields - names match the GetAll query parameters. */
export const buildFeederSearchFields = ({ groupOptions = [] } = {}) => [
  {
    label: 'Feeder Code',
    name: 'feederCode',
    type: 'text',
    placeholder: 'Enter Feeder Code'
  },
  {
    label: 'Feeder Name',
    name: 'feederName',
    type: 'text',
    placeholder: 'Enter Feeder Name'
  },
  {
    // GetAll and the export both filter on it (GroupId / groupId).
    label: 'Group',
    name: 'groupId',
    type: 'dropdown',
    isSearchable: true,
    options: groupOptions,
    dataLabel: 'label',
    dataValue: 'value',
    placeholder: 'Select Group'
  }
];

/**
 * Body for Feeder/GetFeederExportExcel: the filter panel's current values plus
 * the page the list is showing, so the download matches the table. The panel's
 * names already match FeederFilterDto; the DTO rejects unknown keys, so only
 * these are sent. pageNumber/pageSize are required by the DTO.
 */
export const toFeederExportFilter = (
  searchValues = {},
  { pageNumber, pageSize } = {}
) => ({
  pageNumber,
  pageSize,
  feederCode: searchValues?.feederCode,
  feederName: searchValues?.feederName,
  groupId: searchValues?.groupId
});

// -------------------------- feeder recon config --------------------------

export const buildFeederReconColumns = ({ page, size }) => [
  {
    id: 'sl',
    header: 'SL',
    size: 50,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false,
    cell: ({ row }) => row.index + 1 + size * (page - 1)
  },
  {
    header: 'Feeder Name',
    accessorKey: 'feederName',
    filterFn: 'customFilter'
  },
  {
    header: 'Recon GL Number',
    accessorKey: 'reconGlNo',
    filterFn: 'customFilter'
  },
  {
    header: 'Recon GL Name',
    accessorKey: 'reconGlName',
    filterFn: 'customFilter'
  }
];

/**
 * `isSearchable` (not `type: 'searchableDropdown'`) is what `CommonFilterFields`
 * recognises - it routes the field to `AccReactSelectInputController` and maps
 * `options` through `dataValue`/`dataLabel`.
 */
export const buildFeederReconSearchFields = ({ reconGlOptions = [] }) => [
  {
    label: 'Feeder Name',
    name: 'feederName',
    type: 'text',
    placeholder: 'Enter Feeder Name'
  },
  {
    label: 'Recon GL',
    name: 'reconGlId',
    isSearchable: true,
    options: reconGlOptions,
    dataLabel: 'name',
    dataValue: 'id'
  }
];

// ---------------------- feeder <-> recon GL mapping ----------------------

/**
 * `FeederReconGlMap/GetPartiesByReconGl?reconGlId=&groupIds=` answers with
 * every feeder of the picked groups, each annotated with its mapping to that
 * GL (URL built by `buildReconGlMapUrl` in `@accounting/utils/reconGlMap`):
 *
 *   { id, name, code, feederReconGlMap: { id, feederId, isEditable } | null }
 *
 * So the whole list is the multiselect's options, and the ones carrying a map
 * are its baseline selection. `isEditable: false` marks a mapping the backend
 * won't let this screen move. Same shape as Employee's `GetEmployeeReconGls`.
 */
export const buildFeederMapSelection = (feeders = []) => {
  const options = (feeders ?? []).map((feeder) => ({
    label: `${feeder?.name ?? ''} (${feeder?.code ?? ''})`,
    value: feeder?.id,
    isDisabled: feeder?.feederReconGlMap?.isEditable === false,
    mapId: feeder?.feederReconGlMap?.id ?? null
  }));

  return { options, selected: options.filter((option) => !!option.mapId) };
};

/**
 * The screen edits a set; `SaveMap` takes a changeset. What the user newly
 * ticked becomes `addedItems`, what they un-ticked becomes `deletedItems`
 * (carrying the existing map id so the backend can find the row to remove).
 * Anything untouched appears in neither list.
 *
 * Locked mappings are dropped from BOTH sides first, so one can never be read
 * as a deletion just because the control renders it as unselectable.
 */
export const buildFeederMapChangeset = ({
  initialSelection = [],
  currentSelection = [],
  reconGlId
}) => {
  const selectable = (list = []) => list.filter((item) => !item?.isDisabled);

  const initialMap = new Map(
    selectable(initialSelection).map((item) => [item.value, item])
  );
  const currentMap = new Map(
    selectable(currentSelection).map((item) => [item.value, item])
  );

  // `id` is the mapping row's id: absent for a row that does not exist yet,
  // so it is omitted rather than sent as null.
  const toMapItem = (item) => ({
    ...(item?.mapId ? { id: item.mapId } : {}),
    feederId: item?.value,
    reconGlId
  });

  return {
    addedItems: [...currentMap.values()]
      .filter((item) => !initialMap.has(item.value))
      .map(toMapItem),
    deletedItems: [...initialMap.values()]
      .filter((item) => !currentMap.has(item.value))
      .map(toMapItem)
  };
};
