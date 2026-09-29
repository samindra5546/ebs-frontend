// --- other modules ---
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

export const VOUCHER_NO_PLACEHOLDER = 'XX-XX-XXX-XXXX';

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
    return { label: code ?? value, value };
  });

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

const toNumberOrNull = (value) => {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

export const buildDisposalPayload = (data, { isSale }) => {
  const hasCustomer = isSale && Boolean(data.customerId);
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

export const getHeadings = ({
  methodOptions = [],
  paymentTypeOptions = []
}) => [
  { label: 'Disposal Code', key: 'disposalCode' },
  {
    label: 'Asset',
    key: 'assetName',
    render: (value, item) =>
      nameWithCode(
        value ?? item?.assetRegistrationName,
        item?.assetRegistrationCode ?? item?.assetCode
      )
  },
  { label: 'Asset Group', key: 'assetGroupName' },
  {
    label: 'Disposal Date',
    key: 'disposalDate',
    className: 'text-center',
    render: (value) => formatDate(value)
  },
  {
    label: 'Method',
    key: 'disposalMethod',
    render: (value, item) =>
      item?.disposalMethodName || getEnumName(methodOptions, value) || '-'
  },
  {
    label: 'Payment Type',
    key: 'paymentType',
    render: (value, item) =>
      item?.paymentTypeName || getEnumName(paymentTypeOptions, value) || '-'
  },
  {
    label: 'Sale Value',
    key: 'saleValue',
    className: 'text-end',
    render: (value) => amountFormatter(Number(value) || 0)
  },
  {
    label: 'Customer',
    key: 'customerName',
    render: (value, item) => nameWithCode(value, item?.customerCode) || '-'
  },
  { label: 'Voucher No', key: 'voucherDocumentNumber' }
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
    placeholder: 'Select Asset Group'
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
    placeholder: 'Select Customer'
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
