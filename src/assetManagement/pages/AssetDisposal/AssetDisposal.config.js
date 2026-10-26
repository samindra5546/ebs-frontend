// --- other modules ---
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

export const VOUCHER_NO_PLACEHOLDER = 'XX-XX-XXX-XXXX';

export const DISPOSAL_METHOD = {
  Sale: 1,
  Scrap: 2,
  Donation: 3,
  WriteOff: 4
};

export const SALE_PAYMENT_TYPE = {
  Cash: 1,
  Credit: 2
};

const firstDefined = (...values) =>
  values.find((value) => value !== undefined && value !== null && value !== '');

export const nameWithCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

const normalizeText = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase();

export const toEnumOptions = (items = []) =>
  (items ?? []).map((item) => ({
    ...item,
    value: firstDefined(item?.value, item?.id),
    name: firstDefined(item?.name, item?.label, item?.text) ?? ''
  }));

export const findEnumValueByName = (options = [], keyword) =>
  options.find((option) => normalizeText(option?.name).includes(keyword))
    ?.value;

export const getEnumName = (options = [], value) =>
  options.find((option) => String(option?.value) === String(value))?.name ?? '';

export const toRegistrationOptions = (items = []) =>
  (items ?? []).map((item) => {
    const id = firstDefined(item?.assetRegistrationId, item?.id, item?.value);
    const name = firstDefined(item?.assetName, item?.name, item?.label);
    const code = firstDefined(item?.assetCode, item?.code);
    return { ...item, id, displayLabel: nameWithCode(name, code) || id };
  });

const toNumberOrNull = (value) => {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

export const toUnitOptions = (items = []) =>
  (items ?? []).map((item) => {
    const value = firstDefined(
      item?.assetRegistrationDetailId,
      item?.id,
      item?.value
    );
    const code = firstDefined(
      item?.unitCode,
      item?.assetCode,
      item?.code,
      item?.name,
      item?.label
    );
    return {
      label: code ?? value,
      value,
      unitCode: code ?? '',
      assetCode: item?.assetCode ?? '',
      assetName: item?.assetName ?? '',
      serialOrModelNo: item?.serialOrModelNo ?? '',
      location: item?.location ?? '',
      unitCost: toNumberOrNull(item?.unitCost),
      totalCost: toNumberOrNull(item?.totalCost),
      accumulatedDepreciation: toNumberOrNull(item?.accumulatedDepreciation),
      writtenDownValue: toNumberOrNull(item?.writtenDownValue),
      lastDepreciatedDate: item?.lastDepreciatedDate ?? null
    };
  });

const normalizeKey = (value) =>
  String(value ?? '')
    .trim()
    .toUpperCase();

export const unitMatchesSearch = (unit, search) => {
  const keyword = normalizeText(search);
  if (!keyword) return true;
  return [
    unit?.unitCode,
    unit?.serialOrModelNo,
    unit?.assetCode,
    unit?.assetName,
    unit?.location
  ]
    .map(normalizeText)
    .some((text) => text.includes(keyword));
};

export const findUnitByScan = (units = [], scanned) => {
  const key = normalizeKey(scanned);
  if (!key) return undefined;
  return (units ?? []).find(
    (unit) =>
      normalizeKey(unit?.unitCode) === key ||
      normalizeKey(unit?.serialOrModelNo) === key
  );
};

export const hasValue = (value) =>
  value !== null && value !== undefined && value !== '';

export const unitColumnsWithData = (columns = [], units = []) =>
  columns.filter(
    (column) =>
      !column.optional || units.some((unit) => hasValue(unit?.[column.key]))
  );

export const isSameUnit = (a, b) =>
  a?.value !== undefined && String(a?.value) === String(b?.value);

export const toCustomerOptions = (items = []) =>
  (items ?? []).map((item) => {
    const customerId = firstDefined(item?.customerId, item?.id);
    const customerName = firstDefined(item?.customerName, item?.name) ?? '';
    const customerCode = firstDefined(item?.customerCode, item?.code) ?? '';
    return {
      ...item,
      customerId,
      customerName,
      customerCode,
      displayLabel: nameWithCode(customerName, customerCode)
    };
  });

export const toIsoOrNull = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00:00.000Z`;
};

export const buildDisposalPayload = (data, { isSale, isCreditSale }) => {
  const hasCustomer = isCreditSale && Boolean(data.customerId);
  return withoutEmptyValues({
    assetRegistrationId: data.assetRegistrationId,
    assetRegistrationDetailIds: (data.assetRegistrationDetailIds ?? [])
      .map((option) => option?.value)
      .filter(Boolean),
    disposalDate: toIsoOrNull(data.disposalDate),
    disposalMethod: toNumberOrNull(data.disposalMethod),
    paymentType: isSale ? toNumberOrNull(data.paymentType) : null,
    saleValue: isSale ? toNumberOrNull(data.saleValue) : null,
    customerId: hasCustomer ? data.customerId : null,
    customerName: hasCustomer ? data.customerName?.trim() : null,
    customerCode: hasCustomer ? data.customerCode?.trim() : null,
    disposalReason: data.disposalReason?.trim()
  });
};

const toVoucherList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.vouchers)) return data.vouchers;
  return data ? [data] : [];
};

const voucherLines = (voucher) =>
  firstDefined(
    voucher?.lines,
    voucher?.voucherLines,
    voucher?.details,
    voucher?.moduleWiseTransactionDetails,
    voucher?.transactionDetails
  ) ?? [];

const lineAmounts = (line) => {
  if (line?.drAmount !== undefined || line?.crAmount !== undefined) {
    return {
      drAmount: Number(line?.drAmount) || 0,
      crAmount: Number(line?.crAmount) || 0
    };
  }
  const drCr = Number(line?.drCrAmount) || 0;
  return { drAmount: drCr > 0 ? drCr : 0, crAmount: drCr < 0 ? -drCr : 0 };
};

const lineAccountNo = (line) =>
  firstDefined(
    line?.accountNumber,
    line?.accountNo,
    line?.accNo,
    line?.chartOfAccountNo,
    line?.glCode
  );

const lineAccountName = (line) =>
  firstDefined(
    line?.accountName,
    line?.accName,
    line?.chartofAccountName,
    line?.glName
  );

const lineParticular = (line) =>
  firstDefined(line?.remarks, line?.accountParticular, line?.particular) ?? '';

export const normalizePreviewVouchers = (data) =>
  toVoucherList(data).map((voucher) => {
    const lines = voucherLines(voucher).map((line) => ({
      ...lineAmounts(line),
      accountNumber: lineAccountNo(line),
      accountName: lineAccountName(line),
      remarks: lineParticular(line)
    }));
    const totalDebit =
      Number(firstDefined(voucher?.totalDebit, voucher?.totalDrCrAmount)) ||
      lines.reduce((sum, line) => sum + line.drAmount, 0);
    return { ...voucher, lines, totalDebit };
  });

export const mapVoucherLines = (voucher) =>
  (voucher?.lines ?? []).map((line) => {
    const isDebitAmount = line.drAmount > 0;
    return {
      chartOfAccountNo: line.accountNumber,
      chartofAccountName: line.accountName,
      drCrAmount: isDebitAmount ? line.drAmount : -line.crAmount,
      accountParticular: line.remarks,
      isDebitAmount
    };
  });

export const mapVoucherInfo = (
  voucher,
  { currencyCode = '', userName = '' }
) => ({
  transNo:
    firstDefined(voucher?.voucherNo, voucher?.transNo) ??
    VOUCHER_NO_PLACEHOLDER,
  transDate:
    firstDefined(
      voucher?.documentDate,
      voucher?.transDate,
      voucher?.disposalDate
    ) ?? new Date(),
  voucherCategoryName:
    firstDefined(voucher?.voucherTypeLabel, voucher?.voucherCategoryName) ??
    'Journal Entry',
  postingStatus: false,
  totalDrCrAmount: voucher?.totalDebit ?? 0,
  currencyInformationCode: currencyCode,
  currencyInformationSymbol: '',
  entryUser: voucher?.entryUser ?? userName,
  entryDate: voucher?.entryDate ?? new Date(),
  postingUser: '',
  postingDate: ''
});

export const mapVoucherPdfRows = (voucher) =>
  (voucher?.lines ?? []).map((line) => ({
    accNo: line.accountNumber,
    accName: line.accountName,
    chartofAccountName: line.accountName,
    accountParticular: line.remarks,
    drAmount: line.drAmount,
    crAmount: line.crAmount
  }));

export const voucherNarration = (voucher) =>
  firstDefined(voucher?.narration, voucher?.genParticular) ??
  'Disposal of fixed asset';

const dash = (value) =>
  value === null || value === undefined || value === '' ? '-' : value;

export const getColumns = ({
  page,
  size,
  methodOptions = [],
  paymentTypeOptions = []
}) => [
  {
    header: 'SL',
    id: 'sl',
    size: 50,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  { header: 'Disposal Code', accessorKey: 'disposalCode' },
  {
    header: 'Asset',
    id: 'asset',
    accessorFn: (row) =>
      nameWithCode(
        row?.assetName ?? row?.assetRegistrationName,
        row?.assetRegistrationCode ?? row?.assetCode
      )
  },
  { header: 'Asset Group', accessorKey: 'assetGroupName' },
  {
    header: 'Disposal Date',
    accessorKey: 'disposalDate',
    cell: ({ getValue }) => formatDate(getValue()),
    meta: { align: 'center' }
  },
  {
    header: 'Method',
    id: 'disposalMethod',
    accessorFn: (row) =>
      row?.disposalMethodName ||
      getEnumName(methodOptions, row?.disposalMethod),
    cell: ({ getValue }) => dash(getValue())
  },
  {
    header: 'Payment Type',
    id: 'paymentType',
    accessorFn: (row) =>
      row?.paymentTypeName || getEnumName(paymentTypeOptions, row?.paymentType),
    cell: ({ getValue }) => dash(getValue())
  },
  {
    header: 'Sale Value',
    id: 'saleValue',
    accessorFn: (row) => Number(row?.saleValue) || 0,
    cell: ({ getValue }) => amountFormatter(getValue()),
    meta: { align: 'right' }
  },
  {
    header: 'Customer',
    id: 'customer',
    accessorFn: (row) => nameWithCode(row?.customerName, row?.customerCode),
    cell: ({ getValue }) => dash(getValue())
  },
  {
    header: 'Voucher No',
    accessorKey: 'voucherDocumentNumber',
    cell: ({ getValue }) => dash(getValue())
  }
];

export const getSearchFields = ({
  assetGroupOptions = [],
  methodOptions = [],
  paymentTypeOptions = [],
  customerOptions = []
}) => [
  {
    label: 'Search',
    name: 'Search',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Asset Group',
    name: 'AssetGroupId',
    type: 'dropdown',
    options: assetGroupOptions,
    dataLabel: 'assetGroupName',
    dataValue: 'id',
    placeholder: 'Select Asset Group',
    isSearchable: true
  },
  {
    label: 'Disposal Method',
    name: 'DisposalMethod',
    type: 'dropdown',
    options: methodOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Method'
  },
  {
    label: 'Payment Type',
    name: 'PaymentType',
    type: 'dropdown',
    options: paymentTypeOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Payment Type'
  },
  {
    label: 'Customer',
    name: 'CustomerId',
    type: 'dropdown',
    options: customerOptions,
    dataLabel: 'displayLabel',
    dataValue: 'customerId',
    placeholder: 'Select Customer',
    isSearchable: true
  },
  {
    label: 'Disposal Date From',
    name: 'DisposalDateFrom',
    type: 'datePicker'
  },
  {
    label: 'Disposal Date To',
    name: 'DisposalDateTo',
    type: 'datePicker'
  }
];
