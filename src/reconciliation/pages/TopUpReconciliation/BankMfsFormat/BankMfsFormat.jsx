// --- third-party packages ---
import { useMemo } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- local ---
import { textColumn } from '../utils/topUpDisplay';
import FormatListPage from '../components/FormatListPage';
import useTopUpLookup from '../hooks/use-top-up-lookup.hook';
import {
  BANK_MFS_COLUMN_ROLES,
  BANK_MFS_FORMAT_PATH
} from './bankMfsFormatConfig';

const COLUMNS = [
  { ...textColumn('Bank / MFS', 'bankName'), size: 200 },
  textColumn('Bank Code', 'bankCode'),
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
  textColumn('Date Column', 'dateColumn'),
  textColumn('Reference Column', 'referenceColumn'),
  textColumn('Deposit Column', 'depositColumn'),
  textColumn('Charge Column', 'chargeColumn'),
  textColumn('Status Column', 'statusColumn'),
  textColumn('Accepted Status', 'statusValues'),
  textColumn('Date Formats', 'dateFormats')
];

const OPTIONAL_COLUMNS = [
  'bankCode',
  'chargeColumn',
  'statusColumn',
  'statusValues',
  'dateFormats',
  'modifiedDate'
];

const toViewRows = (format) => [
  { label: 'Bank / MFS', value: format?.bankName },
  { label: 'Bank Code', value: format?.bankCode },
  { label: 'Sheet Index', value: String(format?.sheetIndex ?? '') },
  { label: 'Header Row', value: String(format?.headerRowNumber ?? '') },
  { label: 'First Data Row', value: String(format?.dataStartRowNumber ?? '') },
  { label: 'Date Formats', value: format?.dateFormats },
  ...BANK_MFS_COLUMN_ROLES.map((role) => ({
    label: `${role.label} Column`,
    value: format?.[role.key]
  })),
  { label: 'Accepted Status Values', value: format?.statusValues }
];

const BankMfsFormat = () => {
  const { options: bankOptions } = useTopUpLookup(API.TOPUP_LOOKUP_BANKS);

  const searchFields = useMemo(
    () => [
      {
        label: 'Search',
        name: 'search',
        type: 'text',
        placeholder: 'Search formats'
      },
      {
        label: 'Bank / MFS',
        name: 'bankId',
        isSearchable: true,
        options: bankOptions,
        dataLabel: 'name',
        dataValue: 'id'
      },
      { label: 'Status', name: 'isActive', type: 'status', isClearable: true }
    ],
    [bankOptions]
  );

  return (
    <FormatListPage
      breadcrumb={BREADCRUMB_TEXT.topUpBankMfsFormat}
      listEndpoint={API.TOPUP_BANK_MFS_FORMAT_LIST}
      getEndpoint={API.TOPUP_BANK_MFS_FORMAT_GET}
      basePath={BANK_MFS_FORMAT_PATH}
      columns={COLUMNS}
      searchFields={searchFields}
      toViewRows={toViewRows}
      optionalColumns={OPTIONAL_COLUMNS}
    />
  );
};

export default BankMfsFormat;
