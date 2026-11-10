// --- other modules ---
import amountFormatter from '@accounting/utils/other-text';

const money = (value) =>
  value === null || value === undefined || value === ''
    ? ''
    : amountFormatter(Number(value));

const rate = (value) =>
  value === null || value === undefined || value === ''
    ? '-'
    : amountFormatter(Number(value));

const amountColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  cell: ({ getValue }) => money(getValue()),
  size: 130,
  meta: { align: 'right' }
});

export const columns = [
  {
    header: 'Particulars',
    accessorKey: 'particulars',
    size: 200
  },
  {
    header: 'Cost',
    id: 'cost',
    meta: { align: 'center' },
    columns: [
      amountColumn('Opening', 'costOpening'),
      amountColumn('Addition', 'costAddition'),
      amountColumn('Disposal', 'costDisposal'),
      amountColumn('Closing', 'costClosing')
    ]
  },
  {
    header: 'Rate',
    id: 'rate',
    meta: { align: 'center' },
    columns: [
      {
        header: 'Dep. Rate %',
        accessorKey: 'depRate',
        cell: ({ getValue }) => rate(getValue()),
        size: 100,
        meta: { align: 'center' }
      }
    ]
  },
  {
    header: 'Depreciation',
    id: 'depreciation',
    meta: { align: 'center' },
    columns: [
      amountColumn('Opening', 'depreciationOpening'),
      amountColumn('Charged', 'depreciationCharged'),
      amountColumn('Disposal', 'depreciationDisposal'),
      amountColumn('Closing', 'depreciationClosing')
    ]
  },
  {
    header: 'WDV',
    id: 'wdv',
    meta: { align: 'center' },
    columns: [amountColumn('Written Down Value', 'writtenDownValue')]
  }
];

const AMOUNT_KEYS = [
  'costOpening',
  'costAddition',
  'costDisposal',
  'costClosing',
  'depreciationOpening',
  'depreciationCharged',
  'depreciationDisposal',
  'depreciationClosing',
  'writtenDownValue'
];

export const buildFooterRows = (total) =>
  total
    ? [
        AMOUNT_KEYS.reduce(
          (row, key) => ({ ...row, [key]: money(total[key]) }),
          { particulars: total.particulars }
        )
      ]
    : [];

export const getSearchFields = ({
  financialYearOptions = [],
  periodOptions = [],
  hasFiscalYear = false,
  onFiscalYearChange,
  isConsolidated = false,
  branchOptions = [],
  currencyOptions = [],
  onBranchesChange = () => {}
}) => [
  {
    label: 'Fiscal Year',
    name: 'FiscalYearId',
    type: 'dropdown',
    options: financialYearOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Fiscal Year',
    isSearchable: true,
    required: true,
    clearOnChange: ['PeriodId'],
    onChangeHandler: onFiscalYearChange
  },
  {
    label: 'Period',
    name: 'PeriodId',
    type: 'searchableDropdown',
    options: periodOptions,
    labelKey: 'name',
    valueKey: 'id',
    optionMaxWidth: '100%',
    isClearable: true,
    readOnly: !hasFiscalYear,
    placeholder: hasFiscalYear
      ? 'Whole fiscal year'
      : 'Select fiscal year first'
  },
  // Like Trial Balance: Currency is always offered, Branches only for a
  // consolidated branch (any other branch searches its own branch id).
  ...(isConsolidated
    ? [
        {
          label: 'Branches',
          name: 'branchIds',
          type: 'searchableMultiselectDropdown',
          options: branchOptions,
          defaultAllSelect: true,
          // Live selection, so the page can offer a lone branch's currency.
          onChangeCustom: onBranchesChange
        }
      ]
    : []),
  {
    label: 'Currency',
    name: 'currencyCode',
    type: 'radioGroup',
    options: currencyOptions,
    dataLabel: 'label',
    dataValue: 'value',
    col: { xs: 12, md: 6, lg: 4, xl: 3 }
  }
];

const exportColumns = columns.flatMap((col) =>
  col.columns
    ? col.columns.map((child) => ({
        key: child.accessorKey,
        label: child.header
      }))
    : [{ key: col.accessorKey, label: col.header }]
);

const groupHeaders = columns.map((col) => ({
  title: col.columns ? col.header : '',
  colspan: col.columns?.length ?? 1
}));

const isAmount = (key) => AMOUNT_KEYS.includes(key);

const pdfCell = (row, key) => {
  if (isAmount(key)) return money(row?.[key]);
  if (key === 'depRate') return rate(row?.[key]);
  return row?.[key] ?? '-';
};

export const buildPdfContent = (rows, total) => {
  const groupRow = groupHeaders.flatMap(({ title, colspan }) => [
    { text: title, colSpan: colspan, bold: true, alignment: 'center' },
    ...Array(colspan - 1).fill({})
  ]);
  const headerRow = exportColumns.map(({ label }) => ({
    text: label,
    bold: true
  }));
  const bodyRows = rows.map((row) =>
    exportColumns.map(({ key }) => ({
      text: pdfCell(row, key),
      alignment: isAmount(key) ? 'right' : 'left'
    }))
  );
  const totalRow = total
    ? [
        exportColumns.map(({ key }) => ({
          text: key === 'depRate' ? '' : pdfCell(total, key),
          bold: true,
          alignment: isAmount(key) ? 'right' : 'left'
        }))
      ]
    : [];

  return {
    fontSize: 7,
    table: {
      headerRows: 2,
      widths: exportColumns.map(({ key }) =>
        key === 'particulars' ? 'auto' : '*'
      ),
      body: [groupRow, headerRow, ...bodyRows, ...totalRow]
    },
    layout: { hLineColor: 'gray', vLineColor: 'gray' }
  };
};

export const excelDecoration = exportColumns.map(({ key, label }) => ({
  key,
  label,
  width: key === 'particulars' ? 25 : 15,
  ...(isAmount(key)
    ? { format: '#,##0.00', render: (row) => Number(row?.[key] ?? 0) }
    : {}),
  ...(key === 'depRate'
    ? {
        format: '0.00',
        align: 'center',
        render: (row) =>
          row?.depRate === null ||
          row?.depRate === undefined ||
          row?.depRate === ''
            ? ''
            : Number(row.depRate)
      }
    : {})
}));

export const excelGroupHeaders = groupHeaders;

export const buildExcelTotalRow = (total) =>
  exportColumns.reduce(
    (row, { key }) => ({
      ...row,
      [key]: isAmount(key) ? Number(total?.[key] ?? 0) : ''
    }),
    { particulars: total?.particulars ?? 'Total' }
  );
