// --- other modules ---
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { nameWithCode } from '../AssetDisposal/AssetDisposal.config';

export const NODE_LEVEL = { TYPE: 1, GROUP: 2, NAME: 3 };

const ALIGN_BY_KIND = {
  amount: 'right',
  number: 'center',
  date: 'center'
};

const toNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const rawValue = (field, row) =>
  field.value ? field.value(row) : row?.[field.key];

export const fieldText = (field, row) => {
  const value = rawValue(field, row);
  if (field.kind === 'amount') return amountFormatter(value);
  if (field.kind === 'date') return formatDate(value);
  return value ?? '';
};

const tableValue = (field, row) =>
  field.kind === 'amount'
    ? toNumber(rawValue(field, row))
    : fieldText(field, row);

export const toTableColumn = (field) => ({
  header: field.label,
  id: field.key,
  accessorFn: (row) => tableValue(field, row),
  ...(field.kind === 'amount' && {
    cell: ({ getValue }) => amountFormatter(getValue())
  }),
  ...(field.size && { size: field.size }),
  meta: { align: ALIGN_BY_KIND[field.kind] ?? 'left' }
});

export const matchesSearch = (fields, row, search) => {
  const lowerSearch = search?.trim()?.toLowerCase();
  if (!lowerSearch) return true;
  return fields.some((field) =>
    String(tableValue(field, row) ?? '')
      .toLowerCase()
      .includes(lowerSearch)
  );
};

export const sumField = (rows, key) =>
  rows.reduce((total, row) => total + toNumber(row?.[key]), 0);

export const toExcelDecoration = (fields) =>
  fields.map((field) =>
    field.kind === 'amount'
      ? {
          key: field.key,
          label: field.label,
          format: '#,##0.00',
          width: field.excelWidth ?? 18
        }
      : {
          key: field.key,
          label: field.label,
          align: ALIGN_BY_KIND[field.kind] ?? 'left',
          width: field.excelWidth ?? 18,
          render: (row) => fieldText(field, row)
        }
  );

export const toPdfTable = (fields, rows, isBold = () => false) => ({
  headerRows: 1,
  widths: fields.map((field) => field.pdfWidth ?? '*'),
  body: [
    fields.map((field) => ({
      text: field.label,
      bold: true,
      fillColor: '#eeeeee'
    })),
    ...rows.map((row) =>
      fields.map((field) => ({
        text: String(fieldText(field, row)),
        bold: isBold(row),
        alignment: ALIGN_BY_KIND[field.kind] ?? 'left'
      }))
    )
  ]
});

const assetTypeLabel = (node) =>
  node?.nodeLevel === NODE_LEVEL.TYPE ? (node?.name ?? '') : '';

const assetGroupLabel = (node) =>
  node?.nodeLevel === NODE_LEVEL.GROUP
    ? nameWithCode(node?.name, node?.code)
    : '';

const assetNameLabel = (node) =>
  node?.nodeLevel === NODE_LEVEL.NAME ? (node?.name ?? '') : '';

export const TREE_FIELDS = [
  {
    key: 'assetType',
    label: 'Asset Type',
    kind: 'text',
    value: assetTypeLabel,
    size: 150
  },
  {
    key: 'assetGroup',
    label: 'Asset Group',
    kind: 'text',
    value: assetGroupLabel,
    size: 220,
    excelWidth: 28
  },
  {
    key: 'assetName',
    label: 'Asset Name',
    kind: 'text',
    value: assetNameLabel,
    size: 220,
    excelWidth: 28
  },
  {
    key: 'numberOfAssetUnits',
    label: 'No. of Asset',
    kind: 'number',
    size: 110,
    pdfWidth: 55
  },
  { key: 'totalCost', label: 'Total Price', kind: 'amount', pdfWidth: 90 },
  {
    key: 'accumulatedDepreciation',
    label: 'Total Accumulated Depreciation',
    kind: 'amount',
    pdfWidth: 110
  },
  {
    key: 'writtenDownValue',
    label: 'Total Book Value',
    kind: 'amount',
    pdfWidth: 90
  }
];

export const treeColumns = [
  {
    header: '',
    accessorKey: 'treeToggle',
    size: 60,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false,
    meta: {
      hideInToggler: true,
      leafIcon: (node) => (node?.nodeLevel === NODE_LEVEL.NAME ? '🔵' : '')
    }
  },
  ...TREE_FIELDS.map((field) => ({
    ...toTableColumn(field),
    enableSorting: false
  }))
];

const nodeContext = (node, parentContext) => {
  if (node?.nodeLevel === NODE_LEVEL.TYPE) {
    return { assetTypeName: node?.name };
  }
  if (node?.nodeLevel === NODE_LEVEL.GROUP) {
    return {
      ...parentContext,
      assetGroupId: node?.id,
      assetGroupName: node?.name,
      assetGroupCode: node?.code
    };
  }
  return parentContext;
};

// A row opens the details page when it carries an asset group: group + name
// for an asset-name row, the group alone for a group row.
export const isViewableNode = (node) =>
  node?.nodeLevel === NODE_LEVEL.NAME || node?.nodeLevel === NODE_LEVEL.GROUP;

export const enrichAssetTree = (nodes = [], parentContext = {}) =>
  nodes.map((node) => {
    const context = nodeContext(node, parentContext);
    return {
      ...node,
      ...context,
      ...(isViewableNode(node) && {
        rowKey: `${context?.assetGroupId}:${node?.nodeLevel === NODE_LEVEL.NAME ? node?.name : ''}`
      }),
      children: enrichAssetTree(node?.children ?? [], context)
    };
  });

export const filterAssetTree = (nodes = [], search = '') => {
  if (!search?.trim()) return nodes;

  return nodes.reduce((acc, node) => {
    const matchedChildren = filterAssetTree(node?.children ?? [], search);
    if (matchesSearch(TREE_FIELDS, node, search) || matchedChildren.length) {
      acc.push({ ...node, children: matchedChildren });
    }
    return acc;
  }, []);
};

export const flattenAssetTree = (nodes = [], rows = []) => {
  nodes.forEach((node) => {
    rows.push(node);
    flattenAssetTree(node?.children ?? [], rows);
  });
  return rows;
};

export const DETAIL_FIELDS = [
  { key: 'unitCode', label: 'Asset Code', kind: 'text', size: 160 },
  { key: 'specification', label: 'Specification', kind: 'text', size: 180 },
  { key: 'supplierName', label: 'Supplier', kind: 'text', size: 150 },
  {
    key: 'purchaseOrderOrInvoiceNo',
    label: 'PO / Invoice No.',
    kind: 'text',
    size: 150
  },
  { key: 'purchaseDate', label: 'Purchase Date', kind: 'date', size: 130 },
  {
    key: 'dateOfAcquisition',
    label: 'Acquisition Date',
    kind: 'date',
    size: 130
  },
  {
    key: 'depreciationStartDate',
    label: 'Depreciation Start',
    kind: 'date',
    size: 140
  },
  {
    key: 'warrantyExpiryDate',
    label: 'Warranty Expiry',
    kind: 'date',
    size: 130
  },
  {
    key: 'voucherDocumentNumber',
    label: 'Voucher No.',
    kind: 'text',
    size: 180,
    excelWidth: 24
  },
  { key: 'unitCost', label: 'Cost/Unit', kind: 'amount' },
  { key: 'installationCost', label: 'Installation Cost', kind: 'amount' },
  { key: 'carryingCost', label: 'Carrying Cost', kind: 'amount' },
  { key: 'otherCost', label: 'Other Cost', kind: 'amount' },
  { key: 'maintenanceCost', label: 'Maintenance Cost', kind: 'amount' },
  { key: 'revaluationAmount', label: 'Revaluation', kind: 'amount' },
  { key: 'totalCost', label: 'Total Cost', kind: 'amount' },
  {
    key: 'accumulatedDepreciation',
    label: 'Accumulated Dep.',
    kind: 'amount'
  },
  { key: 'writtenDownValue', label: 'Book Value', kind: 'amount' },
  {
    key: 'lastDepreciatedDate',
    label: 'Last Depreciated',
    kind: 'date',
    size: 140
  }
];

const hasValue = (value) =>
  value !== null && value !== undefined && String(value).trim() !== '';

export const emptyFieldKeys = (fields, rows = []) =>
  rows.length
    ? fields
        .filter((field) => !rows.some((row) => hasValue(rawValue(field, row))))
        .map((field) => field.key)
    : null;

export const DETAIL_AMOUNT_FIELDS = DETAIL_FIELDS.filter(
  (field) => field.kind === 'amount'
);

export const detailColumns = [
  {
    header: 'SL',
    id: 'sl',
    size: 50,
    cell: ({ row, table }) =>
      table.getRowModel().rows.findIndex((item) => item.id === row.id) + 1,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false,
    meta: { hideInToggler: true }
  },
  ...DETAIL_FIELDS.map(toTableColumn)
];
