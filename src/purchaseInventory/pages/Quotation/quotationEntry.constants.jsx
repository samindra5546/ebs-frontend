// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { allowOnlyNumber } from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import { formatGroupedAmountInput } from '@requisition/components/requisition-creation/requisitionAmountInput';

// --- @purchaseInventory module ---
import {
  parseDateOnly,
  toNumber
} from '@purchaseInventory/Utils/documentFormHelpers';

// Included / Excluded are the only choices the design shows. The id the
// backend wants for each is not known yet, so the form holds the NAME (hydrated
// from `*StatusName`) and the payload mapping comes with the save API.
const INCLUSION_OPTIONS = [{ name: 'Included' }, { name: 'Excluded' }];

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
  deliveryChargeStatus: valueOrEmpty(info?.deliveryChargeStatusName),
  vatStatus: valueOrEmpty(info?.vatStatusName),
  vatPercent: numberOrEmpty(info?.vatPercent),
  aitStatus: valueOrEmpty(info?.aitStatusName),
  aitPercent: numberOrEmpty(info?.aitPercent),
  paymentMode: valueOrEmpty(info?.paymentModeName),
  paymentTerm: valueOrEmpty(info?.paymentTerm),
  offerValidity: valueOrEmpty(info?.offerValidity)
});

const readOnlyText = (label, name) => ({
  label,
  name,
  type: 'text',
  disabled: true
});

const readOnlyDate = (label, name) => ({
  label,
  name,
  type: 'datePicker',
  disabled: true
});

/** Everything from the RFQ / quotation record; none of it can be edited. */
export const getQuotationHeaderFields = () => [
  readOnlyText('Quotation No', 'quotationNo'),
  readOnlyDate('Quotation Date', 'quotationDate'),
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

const inclusionField = (label, name, disabled) => ({
  label,
  name,
  type: 'dropdown',
  options: INCLUSION_OPTIONS,
  dataLabel: 'name',
  dataValue: 'name',
  placeholder: 'Select',
  disabled
});

/** The vendor's terms. All optional; editable while the quotation is. */
export const getQuotationTermsFields = ({
  canEdit,
  vatStatus,
  aitStatus,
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
  inclusionField('Delivery Charge', 'deliveryChargeStatus', !canEdit),
  inclusionField('VAT Status', 'vatStatus', !canEdit),
  {
    label: 'VAT %',
    name: 'vatPercent',
    type: 'number',
    min: 0,
    max: 100,
    // A percent only means something once a VAT status is chosen.
    disabled: !canEdit || !vatStatus
  },
  inclusionField('AIT Status', 'aitStatus', !canEdit),
  {
    label: 'AIT %',
    name: 'aitPercent',
    type: 'number',
    min: 0,
    max: 100,
    disabled: !canEdit || !aitStatus
  },
  {
    label: 'Payment Mode',
    name: 'paymentMode',
    type: 'dropdown',
    // No payment-mode endpoint is wired yet: the saved value is the only
    // option, so a quotation still shows what it holds.
    options: paymentModeOptions,
    dataLabel: 'name',
    dataValue: 'name',
    placeholder: 'Select',
    disabled: !canEdit
  },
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
