// --- third-party packages ---
import { useCallback, useMemo } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- local ---
import FormatListPage from '../components/FormatListPage';
import useTopUpEnum from '../hooks/use-top-up-enum.hook';
import { ENUM_QUERY_OPTIONS } from '../utils/topUpRun';
import {
  TOPUP_LIST_FORMAT_PATH,
  TOPUP_LIST_FORMAT_TYPE,
  toListRoles
} from './topUpListFormatConfig';

const BASE_PARAMS = { formatType: TOPUP_LIST_FORMAT_TYPE };

const columnsOf = (format) => format?.columns ?? format?.columnMap ?? {};

const COLUMNS = [
  { header: 'Type', accessorKey: 'formatTypeName', filterFn: 'customFilter' },
  { header: 'Name', accessorKey: 'name', size: 200, filterFn: 'customFilter' },
  {
    header: 'Header Row',
    accessorKey: 'headerRowNumber',
    meta: { align: 'center' },
    enableColumnFilter: false
  },
  {
    header: 'Data Start Row',
    accessorKey: 'dataStartRowNumber',
    meta: { align: 'center' },
    enableColumnFilter: false
  },
  {
    header: 'Mapped Columns',
    accessorKey: 'mappedColumns',
    size: 320,
    filterFn: 'customFilter'
  },
  {
    header: 'Accepted Status',
    accessorKey: 'statusValues',
    filterFn: 'customFilter'
  },
  {
    header: 'Date Formats',
    accessorKey: 'dateFormats',
    filterFn: 'customFilter'
  }
];

const TopUpListFormat = () => {
  const { names: formatTypeNames } = useTopUpEnum('FormatTypes');
  const { data: fieldsResponse } = useGET(
    `${API.TOPUP_LIST_FORMAT_FIELDS}?formatType=${TOPUP_LIST_FORMAT_TYPE}`,
    null,
    true,
    ENUM_QUERY_OPTIONS
  );
  const roles = useMemo(
    () => toListRoles(fieldsResponse?.data),
    [fieldsResponse]
  );

  const toRow = useCallback(
    (row) => ({
      ...row,
      formatTypeName:
        formatTypeNames.get(String(row?.formatType)) ?? row?.formatType ?? '',
      mappedColumns: Object.entries(columnsOf(row))
        .map(([field, title]) => `${field}: ${title}`)
        .join(', ')
    }),
    [formatTypeNames]
  );

  const toViewRows = (format) => [
    { label: 'Type', value: formatTypeNames.get(String(format?.formatType)) },
    { label: 'Name', value: format?.name },
    { label: 'Sheet Index', value: String(format?.sheetIndex ?? '') },
    { label: 'Header Row', value: String(format?.headerRowNumber ?? '') },
    {
      label: 'First Data Row',
      value: String(format?.dataStartRowNumber ?? '')
    },
    { label: 'Date Formats', value: format?.dateFormats },
    ...roles.map((role) => ({
      label: role.label,
      value: columnsOf(format)?.[role.previewField]
    })),
    { label: 'Accepted Status Values', value: format?.statusValues }
  ];

  const searchFields = useMemo(
    () => [
      { label: 'Status', name: 'isActive', type: 'status', isClearable: true }
    ],
    []
  );

  return (
    <FormatListPage
      breadcrumb={BREADCRUMB_TEXT.topUpListFormat}
      listEndpoint={API.TOPUP_LIST_FORMAT_LIST}
      getEndpoint={API.TOPUP_LIST_FORMAT_GET}
      basePath={TOPUP_LIST_FORMAT_PATH}
      columns={COLUMNS}
      searchFields={searchFields}
      baseParams={BASE_PARAMS}
      toRow={toRow}
      toViewRows={toViewRows}
      optionalColumns={['dateFormats', 'modifiedDate']}
    />
  );
};

export default TopUpListFormat;
