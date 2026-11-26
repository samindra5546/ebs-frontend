// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { allowOnlyNumber } from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import { formatGroupedAmountInput } from '@requisition/components/requisition-creation/requisitionAmountInput';

// --- @purchaseInventory module ---
import {
  emptyToNull,
  parseDateOnly,
  toNumber,
  toNumericId
} from '@purchaseInventory/Utils/documentFormHelpers';

const valueOrEmpty = (value) => value ?? '';

// The API sends "0.00000" for none; an empty box reads better than 0.
const numberOrEmpty = (value) => toNumber(value) || '';

/** Maps a saved quotation (Quotation/Get/{id}) onto the form. */
export const buildQuotationFormValues = (info) => ({
  // header (all read-only)
  quotationNo: valueOrEmpty(info?.quotationNo),
  quotationDate: parseDateOnly(info?.quotationDate),
  requisitionNos: valueOrEmpty(info?.requisitionNos),
  rfqNo: valueOrEmpty(info?.rfqNo),
  rfqSubject: valueOrEmpty(info?.rfqSubject),
  supplierName: valueOrEmpty(info?.supplierName),
  contactPerson: valueOrEmpty(info?.contactPerson),
  rfqDate: parseDateOnly(info?.rfqDate),
  deliveryWarehouseName: valueOrEmpty(info?.deliveryWarehouseName),
  currencyCode: valueOrEmpty(info?.currencyCode),
  submissionDeadline: parseDateOnly(info?.submissionDeadline),
  branchName: valueOrEmpty(info?.branchName),
  purposeName: valueOrEmpty(info?.purposeName),
  entryViaName: valueOrEmpty(info?.entryViaName),
  rfqDetails: valueOrEmpty(info?.rfqDetails),
  // items: only unit price and remarks are editable
  items: (info?.items ?? [])
    .filter((item) => !item?.isRemoved)
    .map((item) => ({
      id: item?.id,
      itemCode: valueOrEmpty(item?.itemCode),
      description: valueOrEmpty(item?.description || item?.productName),
      uomName: valueOrEmpty(item?.uomName),
      quantity: toNumber(item?.quantity),
      unitPrice: numberOrEmpty(item?.unitPrice),
      remarks: valueOrEmpty(item?.remarks)
    })),
  files: null,
  // terms
  brand: valueOrEmpty(info?.brand),
  countryOfOrigin: valueOrEmpty(info?.countryOfOrigin),
  technicalSpecification: valueOrEmpty(info?.technicalSpecification),
  deliveryDays: valueOrEmpty(info?.deliveryDays),
  guaranteeWarranty: valueOrEmpty(info?.guaranteeWarranty),
  deliveryChargeStatus: valueOrEmpty(info?.deliveryChargeStatus),
  deliveryCharge: numberOrEmpty(info?.deliveryCharge),
  vatStatus: valueOrEmpty(info?.vatStatus),
  vatPercent: numberOrEmpty(info?.vatPercent),
  aitStatus: valueOrEmpty(info?.aitStatus),
  aitPercent: numberOrEmpty(info?.aitPercent),
  paymentMode: valueOrEmpty(info?.paymentMode),
  paymentTerm: valueOrEmpty(info?.paymentTerm),
  offerValidity: valueOrEmpty(info?.offerValidity)
});

const readOnlyText = (label, name) => ({
  label,
  name,
  type: 'text',
  disabled: true
});

// The date picker honours `readOnly` only (it ignores `disabled`).
const readOnlyDate = (label, name) => ({
  label,
  name,
  type: 'datePicker',
  readOnly: true
});

/**
 * Everything from the RFQ / quotation record is read-only except the Quotation
 * Date, which the user sets (while the quotation is editable).
 */
export const getQuotationHeaderFields = ({ canEdit }) => [
  readOnlyText('Quotation No', 'quotationNo'),
  {
    label: 'Quotation Date',
    name: 'quotationDate',
    type: 'datePicker',
    required: true,
    canEdit: true,
    readOnly: !canEdit
  },
  readOnlyText('Purchase Requisition No', 'requisitionNos'),
  readOnlyText('RFQ Code', 'rfqNo'),
  readOnlyText('RFQ Subject', 'rfqSubject'),
  readOnlyText('Vendor', 'supplierName'),
  readOnlyText('Contact Person', 'contactPerson'),
  readOnlyDate('RFQ Raise Date', 'rfqDate'),
  readOnlyText('Delivery Location', 'deliveryWarehouseName'),
  readOnlyText('Currency', 'currencyCode'),
  readOnlyDate('Submission Deadline', 'submissionDeadline'),
  readOnlyText('Branch', 'branchName'),
  readOnlyText('Purpose', 'purposeName'),
  readOnlyText('Entry Via', 'entryViaName')
];

const dropdownField = (label, name, options, readOnly, extra = {}) => ({
  label,
  name,
  type: 'searchableDropdown',
  options,
  labelKey: 'name',
  valueKey: 'id',
  placeholder: 'Select',
  // The searchable dropdown honours `readOnly`, not `disabled`.
  readOnly,
  ...extra
});

// A percent is digits and one dot only (no sign, no letters, even when pasted),
// two decimals, and never above 100. 'text' rather than 'number': a number
// input still lets "-" through.
const percentField = (label, name, disabled) => ({
  label,
  name,
  type: 'text',
  disabled,
  placeholder: '%',
  style: { textAlign: 'right', minHeight: '2.7rem' },
  onKeyPress: allowOnlyNumber,
  onChangeCustom: (e) => {
    formatGroupedAmountInput(e);
    if (toNumber(e.target.value) > 100) e.target.value = '100';
  }
});

/**
 * VAT / AIT carry a percent only when the status is "Excluded" (it is charged
 * on top). Included and Not Applicable have no percent to enter. Decided by
 * the option NAME, never its id - backend enum values are data.
 */
export const isPercentApplicable = (options = [], statusId) => {
  const option = options.find((o) => String(o?.id) === String(statusId));
  return /exclud/i.test(option?.name ?? '');
};

/** The vendor's terms. All optional; editable while the quotation is. */
export const getQuotationTermsFields = ({
  canEdit,
  vatPercentEnabled,
  aitPercentEnabled,
  deliveryChargeEnabled,
  onDeliveryChargeStatusChange,
  // Called with the option picked (undefined when cleared), to reset a percent
  // that no longer applies.
  onVatStatusChange,
  onAitStatusChange,
  deliveryChargeOptions = [],
  vatStatusOptions = [],
  aitStatusOptions = [],
  paymentModeOptions = []
}) => [
  {
    label: 'Brand',
    name: 'brand',
    type: 'text',
    placeholder: 'e.g. Bata',
    disabled: !canEdit
  },
  {
    label: 'Country of Origin',
    name: 'countryOfOrigin',
    type: 'text',
    placeholder: 'e.g. Bangladesh',
    disabled: !canEdit
  },
  {
    label: 'Technical Specifications',
    name: 'technicalSpecification',
    type: 'text',
    placeholder: 'Material, size, model...',
    disabled: !canEdit
  },
  {
    label: 'Warranty / Guarantee',
    name: 'guaranteeWarranty',
    type: 'text',
    disabled: !canEdit
  },
  {
    label: 'Delivery Lead Time',
    name: 'deliveryDays',
    type: 'text',
    disabled: !canEdit
  },
  dropdownField(
    'Delivery Charge',
    'deliveryChargeStatus',
    deliveryChargeOptions,
    !canEdit,
    { isClearable: true, onChangeHandler: onDeliveryChargeStatusChange }
  ),
  // Shares Delivery Charge's cell (the dropdown narrows to make room), as a
  // label-less % box, and appears only when Delivery Charge is Excluded.
  {
    ...percentField('', 'deliveryCharge', !canEdit),
    label: undefined,
    inlineWith: 'deliveryChargeStatus',
    hidden: !deliveryChargeEnabled
  },
  dropdownField('VAT Status', 'vatStatus', vatStatusOptions, !canEdit, {
    isClearable: true,
    onChangeHandler: onVatStatusChange
  }),
  percentField('VAT %', 'vatPercent', !canEdit || !vatPercentEnabled),
  dropdownField('AIT Status', 'aitStatus', aitStatusOptions, !canEdit, {
    isClearable: true,
    onChangeHandler: onAitStatusChange
  }),
  percentField('AIT %', 'aitPercent', !canEdit || !aitPercentEnabled),
  dropdownField('Payment Mode', 'paymentMode', paymentModeOptions, !canEdit),
  {
    label: 'Payment Terms',
    name: 'paymentTerm',
    type: 'text',
    disabled: !canEdit
  },
  {
    label: 'Quotation Validity',
    name: 'offerValidity',
    type: 'text',
    disabled: !canEdit
  }
];

const readOnlyCell = (control, name, extra = {}) => (
  <CommonInputFields
    control={control}
    type="text"
    name={name}
    errors={{}}
    disabled
    noBottomMargin
    {...extra}
  />
);

/**
 * Same table as the RFQ form's. Item Code / Description / UOM / Quantity /
 * Total are shown read-only; Unit Price and Remarks are the vendor's to fill.
 */
export const getQuotationItemHeadings = ({
  control,
  getRowIndex,
  getRowTotal,
  canEdit
}) => [
  {
    label: 'Item Code',
    key: 'itemCode',
    style: { minWidth: '140px' },
    render: (_value, row) =>
      readOnlyCell(control, `items.${getRowIndex(row)}.itemCode`)
  },
  {
    label: 'Item Description',
    key: 'description',
    style: { minWidth: '220px' },
    render: (_value, row) =>
      readOnlyCell(control, `items.${getRowIndex(row)}.description`)
  },
  {
    label: 'UOM',
    key: 'uomName',
    style: { minWidth: '100px', maxWidth: '120px' },
    render: (_value, row) =>
      readOnlyCell(control, `items.${getRowIndex(row)}.uomName`)
  },
  {
    label: 'Quantity',
    key: 'quantity',
    style: { minWidth: '120px', maxWidth: '150px' },
    render: (_value, row) =>
      readOnlyCell(control, `items.${getRowIndex(row)}.quantity`, {
        style: { textAlign: 'right', minHeight: '2.7rem' }
      })
  },
  {
    label: 'Unit Price *',
    key: 'unitPrice',
    style: { minWidth: '150px', maxWidth: '150px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        // 'text' + groupSeparatedAmount: the established grouped-money input.
        type="text"
        name={`items.${getRowIndex(row)}.unitPrice`}
        errors={{}}
        groupSeparatedAmount
        style={{ textAlign: 'right', minHeight: '2.7rem' }}
        onKeyPress={allowOnlyNumber}
        onChangeCustom={formatGroupedAmountInput}
        disabled={!canEdit}
        noBottomMargin
      />
    )
  },
  {
    label: 'Total Price',
    key: 'amount',
    style: { minWidth: '150px', maxWidth: '150px' },
    render: (_value, row) =>
      readOnlyCell(control, `items.${getRowIndex(row)}.amount`, {
        style: { textAlign: 'right', minHeight: '2.7rem' },
        value: amountFormatter(getRowTotal(getRowIndex(row)))
      })
  },
  {
    label: 'Remarks',
    key: 'remarks',
    style: { minWidth: '180px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        type="text"
        name={`items.${getRowIndex(row)}.remarks`}
        errors={{}}
        placeholder="Brand, origin, warranty..."
        maxLength={255}
        disabled={!canEdit}
        noBottomMargin
      />
    )
  }
];

const clampPercent = (value) => Math.min(Math.max(toNumber(value), 0), 100);

/**
 * Body of `PUT Quotation/Update`. `submit` false = Save (stays a draft), true =
 * Submit Quotation. Fields this screen has no input for (transport, remarks) go back as the server holds them, so an update never
 * blanks them. A VAT / AIT percent that no longer applies is sent as 0.
 */
export const buildQuotationPayload = ({
  info,
  data,
  submit,
  vatPercentEnabled,
  aitPercentEnabled,
  deliveryChargeEnabled
}) => ({
  id: info?.id,
  paymentTerm: emptyToNull(data?.paymentTerm?.trim()),
  deliveryDays: emptyToNull(data?.deliveryDays?.trim()),
  offerValidity: emptyToNull(data?.offerValidity?.trim()),
  guaranteeWarranty: emptyToNull(data?.guaranteeWarranty?.trim()),
  transportMode: emptyToNull(info?.transportMode),
  brand: emptyToNull(data?.brand?.trim()),
  countryOfOrigin: emptyToNull(data?.countryOfOrigin?.trim()),
  technicalSpecification: emptyToNull(data?.technicalSpecification?.trim()),
  paymentMode: toNumericId(data?.paymentMode),
  transportCostStatus: toNumericId(info?.transportCostStatus),
  transportCost: toNumber(info?.transportCost),
  deliveryChargeStatus: toNumericId(data?.deliveryChargeStatus),
  deliveryCharge: deliveryChargeEnabled ? clampPercent(data?.deliveryCharge) : 0,
  vatStatus: toNumericId(data?.vatStatus),
  vatPercent: vatPercentEnabled ? clampPercent(data?.vatPercent) : 0,
  aitStatus: toNumericId(data?.aitStatus),
  aitPercent: aitPercentEnabled ? clampPercent(data?.aitPercent) : 0,
  remarks: emptyToNull(info?.remarks),
  items: (data?.items ?? []).map((item) => ({
    id: item?.id,
    quantity: toNumber(item?.quantity),
    unitPrice: toNumber(item?.unitPrice),
    isRemoved: false,
    remarks: emptyToNull(item?.remarks?.trim())
  })),
  submit
});
