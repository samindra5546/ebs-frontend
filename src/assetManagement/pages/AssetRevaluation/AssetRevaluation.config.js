// --- other modules ---
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  findEnumValueByName,
  getEnumName,
  nameWithCode,
  normalizePreviewVouchers,
  toIsoOrNull
} from '../AssetDisposal/AssetDisposal.config';

const firstDefined = (...values) =>
  values.find((value) => value !== undefined && value !== null && value !== '');

export const toAmountOrNull = (value) => {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

export const formatAmountOrDash = (value) => {
  const amount = toAmountOrNull(value);
  return amount === null ? '-' : amountFormatter(amount);
};

export const REVALUATION_TYPE = {
  Increase: 1,
  Decrease: 2
};

export const resolveRevaluationEnums = ({ basisOptions = [] }) => ({
  overPriceValue: REVALUATION_TYPE.Increase,
  underPriceValue: REVALUATION_TYPE.Decrease,
  valueAdjustmentValue: findEnumValueByName(basisOptions, 'adjust'),
  improvementValue: findEnumValueByName(basisOptions, 'improve')
});

export const isSameEnum = (value, enumValue) =>
  enumValue !== undefined &&
  value !== '' &&
  value !== null &&
  value !== undefined &&
  String(value) === String(enumValue);

export const toRevaluationUnitOptions = (items = []) =>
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
      previousValue: toAmountOrNull(
        firstDefined(
          item?.writtenDownValue,
          item?.carryingAmount,
          item?.currentValue,
          item?.bookValue,
          item?.netBookValue,
          item?.totalCost,
          item?.unitCost
        )
      )
    };
  });

export const buildUnitRow = (option) => ({
  assetRegistrationDetailId: option?.value,
  unitCode: option?.unitCode || option?.label || '',
  previousValue: option?.previousValue ?? null,
  revaluationType: '',
  valuationBasis: '',
  revaluationAmount: ''
});

export const signedChange = (unit, enums) => {
  const amount = toAmountOrNull(unit?.revaluationAmount) ?? 0;
  if (isSameEnum(unit?.revaluationType, enums.underPriceValue)) return -amount;
  if (isSameEnum(unit?.revaluationType, enums.overPriceValue)) return amount;
  return 0;
};

export const updatedValueOf = (unit, enums) => {
  const previous = toAmountOrNull(unit?.previousValue);
  return previous === null ? null : previous + signedChange(unit, enums);
};

export const hasImprovementUnit = (units = [], improvementValue) =>
  (units ?? []).some((unit) =>
    isSameEnum(unit?.valuationBasis, improvementValue)
  );

export const buildRevaluationPayload = (data, { improvementValue }) => {
  const units = (data?.units ?? []).map((unit) =>
    withoutEmptyValues({
      assetRegistrationDetailId: unit.assetRegistrationDetailId,
      revaluationType: toAmountOrNull(unit.revaluationType),
      valuationBasis: toAmountOrNull(unit.valuationBasis),
      revaluationAmount: toAmountOrNull(unit.revaluationAmount)
    })
  );
  const needsSupplier = hasImprovementUnit(units, improvementValue);

  return withoutEmptyValues({
    assetRegistrationId: data?.assetRegistrationId,
    revaluationDate: toIsoOrNull(data?.revaluationDate),
    revaluationReason: data?.revaluationReason?.trim(),
    supplierId: needsSupplier ? data?.supplierId : null,
    reconGlId: needsSupplier ? data?.reconGlId : null,
    units
  });
};

export const normalizeRevaluationVoucher = (data, revaluationDate) => {
  const source =
    data && !Array.isArray(data) && data?.moduleWiseTransactionMaster
      ? { ...data.moduleWiseTransactionMaster, ...data }
      : data;
  const voucher = normalizePreviewVouchers(source)[0];
  if (!voucher) return null;

  return {
    ...voucher,
    narration:
      firstDefined(voucher?.narration, voucher?.genParticular) ??
      'Revaluation of fixed asset',
    documentDate:
      firstDefined(voucher?.documentDate, voucher?.transDate) ?? revaluationDate
  };
};

export const enumLabel = (options, value, name) =>
  name || getEnumName(options, value) || '-';

export const getHeadings = () => [
  {
    label: 'Asset',
    key: 'assetName',
    render: (value, item) =>
      nameWithCode(value, item?.assetRegistrationCode) || '-'
  },
  { label: 'Asset Group', key: 'assetGroupName' },
  {
    label: 'Revaluation Date',
    key: 'revaluationDate',
    className: 'text-center',
    render: (value) => formatDate(value)
  },
  {
    label: 'Units',
    key: 'numberOfUnits',
    className: 'text-center',
    render: (value) => value ?? '-'
  },
  {
    label: 'Total Increase',
    key: 'totalIncreaseAmount',
    className: 'text-end',
    render: (value) => formatAmountOrDash(value)
  },
  {
    label: 'Total Decrease',
    key: 'totalDecreaseAmount',
    className: 'text-end',
    render: (value) => formatAmountOrDash(value)
  },
  {
    label: 'Net Revaluation',
    key: 'netRevaluationAmount',
    className: 'text-end',
    render: (value) => formatAmountOrDash(value)
  },
  {
    label: 'Supplier',
    key: 'supplierName',
    render: (value) => value || '-'
  },
  {
    label: 'Revalued By',
    key: 'revaluedByName',
    render: (value) => value || '-'
  },
  {
    label: 'Voucher No',
    key: 'voucherDocumentNumber',
    render: (value) => value || '-'
  }
];

export const getSearchFields = ({
  assetGroupOptions = [],
  registrationOptions = [],
  hasAssetGroup = false,
  onAssetGroupChange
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
    isSearchable: true,
    options: assetGroupOptions,
    dataLabel: 'assetGroupName',
    dataValue: 'id',
    optionMaxWidth: '100%',
    isClearable: true,
    clearOnChange: ['AssetRegistrationId'],
    onChangeHandler: onAssetGroupChange
  },
  {
    label: 'Asset Registration',
    name: 'AssetRegistrationId',
    type: 'searchableDropdown',
    options: registrationOptions,
    labelKey: 'displayLabel',
    valueKey: 'id',
    optionMaxWidth: '100%',
    isClearable: true,
    readOnly: !hasAssetGroup,
    placeholder: hasAssetGroup ? '- Select -' : 'Select asset group first'
  },
  {
    label: 'Revaluation Date From',
    name: 'RevaluationDateFrom',
    type: 'datePicker'
  },
  {
    label: 'Revaluation Date To',
    name: 'RevaluationDateTo',
    type: 'datePicker'
  }
];
