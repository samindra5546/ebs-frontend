// --- third-party packages ---
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import chipStyles from '@requisition/components/requisition-dashboard/RequisitionStatusChip.module.css';

// --- @purchaseInventory module ---
import {
  renderAmount,
  renderDate
} from '@purchaseInventory/Utils/listRenderers';

/**
 * Column order/keys mirror the Rfq/GetAll row. The response resolves
 * `purposeName` / `statusName` itself, so no dropdown lookup is needed here.
 */
// Purpose values the Rfq/GetAll `Purpose` filter takes; one list tab per value.
export const RFQ_PURPOSE = Object.freeze({ TRADE: 1, NON_TRADE: 2 });

export const RFQ_PURPOSE_TABS = [
  { key: RFQ_PURPOSE.TRADE, title: 'Trade' },
  { key: RFQ_PURPOSE.NON_TRADE, title: 'Non Trade' }
];

// Same chip as the requisition list (its CSS module), so a status looks the
// same in both. Tones follow requisition's: Draft = neutral (its "Drafted"),
// Sent = purple (its "Sent For Approval"), Rejected = red. Picked by the status
// NAME the row carries; anything else reads as neutral.
const RFQ_STATUS_TONES = {
  draft: 'neutral',
  sent: 'purple',
  rejected: 'red'
};

const renderRfqStatus = (value, item) => {
  const name = item?.statusName ?? value ?? '-';
  const tone = RFQ_STATUS_TONES[String(name).trim().toLowerCase()] ?? 'neutral';

  return (
    <span className={`${chipStyles.chip} ${chipStyles[`chip_${tone}`]}`}>
      {name}
    </span>
  );
};

// "2 of 3 quoted": quotes received out of the vendors asked, in the same chip
// as Status. Light green once every vendor has quoted, light yellow/orange
// while any are still outstanding.
const renderRfqQuotation = (_value, item) => {
  const received = Number(item?.quotesReceived) || 0;
  const total = Number(item?.supplierCount) || 0;
  const tone = total > 0 && received >= total ? 'green' : 'orange';

  return (
    <span className={`${chipStyles.chip} ${chipStyles[`chip_${tone}`]}`}>
      {`${received} of ${total} quoted`}
    </span>
  );
};

export const RFQ_LIST_HEADINGS = [
  { label: 'RFQ No', key: 'rfqNo' },
  { label: 'RFQ Date', key: 'rfqDate', render: renderDate },
  { label: 'Subject', key: 'subject' },
  { label: 'Purpose', key: 'purposeName' },
  { label: 'Requisition No', key: 'requisitionNos' },
  { label: 'Branch', key: 'branchName' },
  { label: 'Delivery Warehouse', key: 'deliveryWarehouseName' },
  {
    label: 'Submission Deadline',
    key: 'submissionDeadline',
    render: renderDate
  },
  {
    label: 'Est. Amount',
    key: 'totalEstAmount',
    className: 'text-end',
    // The row carries its own currency; renderAmount would hardcode BDT.
    render: (value, item) =>
      renderAmount(value).replace('BDT', item?.currencyCode ?? 'BDT')
  },
  {
    label: 'Quotation',
    key: 'quotesReceived',
    className: 'text-center',
    render: renderRfqQuotation
  },
  {
    label: 'Status',
    key: 'statusName',
    className: 'text-center',
    render: renderRfqStatus
  }
];

export const getRfqSearchFields = ({
  currencyOptions = [],
  supplierOptions = []
}) => [
  { label: 'RFQ No', name: 'rfqNo', type: 'text', placeholder: 'RFQ No' },
  { label: 'Subject', name: 'subject', type: 'text', placeholder: 'Subject' },
  {
    label: 'Vendor',
    name: 'supplierId',
    type: 'dropdown',
    options: supplierOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Vendor',
    isSearchable: true
  },
  {
    label: 'Currency',
    name: 'currencyCode',
    type: 'dropdown',
    options: currencyOptions,
    dataLabel: 'code',
    dataValue: 'code',
    placeholder: 'Select Currency',
    isSearchable: true
  },
  { label: 'From Date', name: 'fromDate', type: 'datePicker' },
  { label: 'To Date', name: 'toDate', type: 'datePicker' }
];

// ---------------------------------------------------------------------------
// Create / update form
// ---------------------------------------------------------------------------

export const EMPTY_ITEM = {
  productId: '',
  description: '',
  uomId: '',
  uomName: '',
  quantity: 1,
  estUnitPrice: '',
  remarks: ''
};

export const buildRfqEmptyValues = () => ({
  rfqNo: '',
  requisitionNos: '',
  subject: '',
  currencyId: '',
  supplierIds: [],
  orderingDate: '',
  deliveryDate: '',
  submissionDeadline: '',
  deliveryWarehouseId: '',
  details: '',
  files: null,
  items: [EMPTY_ITEM]
});

export const getRfqHeaderFields = ({
  supplierOptions = [],
  currencyOptions = [],
  warehouseOptions = [],
  requisitionOptions = [],
  onRequisitionChange
}) => [
  {
    label: 'RFQ No',
    name: 'rfqNo',
    type: 'text',
    placeholder: 'System Generated Code',
    disabled: true
  },
  {
    label: 'Subject',
    name: 'subject',
    type: 'text',
    placeholder: 'Subject',
    required: true
  },
  {
    label: 'Purchase Requisition No',
    name: 'requisitionNos',
    type: 'searchableDropdown',
    options: requisitionOptions,
    // Label and stored value are both the requisition code (the payload's
    // `requisitionNos` is that string); picking one fills the items table.
    labelKey: 'requisitionCode',
    valueKey: 'requisitionCode',
    placeholder: 'None (optional)',
    isClearable: true,
    optionMaxWidth: '100%',
    onChangeHandler: onRequisitionChange
  },
  {
    label: 'Vendor',
    name: 'supplierIds',
    type: 'searchableMultiselectDropdown',
    options: supplierOptions,
    placeholder: 'Select vendors',
    required: true
  },
  {
    label: 'Currency',
    name: 'currencyId',
    type: 'searchableDropdown',
    options: currencyOptions,
    labelKey: 'displayLabel',
    valueKey: 'id',
    placeholder: 'Select Currency',
    required: true
  },
  {
    label: 'Ordering Date',
    name: 'orderingDate',
    type: 'datePicker',
    required: true
  },
  {
    label: 'Delivery Date',
    name: 'deliveryDate',
    type: 'datePicker',
    required: true
  },
  {
    label: 'Submission Deadline',
    name: 'submissionDeadline',
    type: 'datePicker',
    required: true
  },
  {
    label: 'Delivery Location',
    name: 'deliveryWarehouseId',
    type: 'searchableDropdown',
    options: warehouseOptions,
    labelKey: 'name',
    valueKey: 'id',
    placeholder: 'Select delivery location',
    required: true
  }
];

export const getRfqItemHeadings = ({
  control,
  errors,
  productOptions,
  getRowIndex,
  getRowTotal,
  setValue,
  onRemove,
  onAppend,
  watchItems,
  canRemove
}) => [
  {
    label: 'Item Code *',
    key: 'productId',
    style: { minWidth: '220px' },
    render: (_value, row) => {
      const index = getRowIndex(row);

      // A product can be quoted once - disable it in every other row.
      const selectedElsewhere = new Set(
        (watchItems ?? [])
          .filter((item, itemIndex) => itemIndex !== index && item?.productId)
          .map((item) => item.productId)
      );

      return (
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name={`items.${index}.productId`}
          options={productOptions.map((option) => ({
            ...option,
            // The dropdown shows the product's SKU, not its name. Falls back
            // to the item code / name if a product has no SKU.
            displayLabel:
              option?.sku ?? option?.itemCode ?? option?.productName,
            disabled: selectedElsewhere.has(option?.id)
          }))}
          labelKey="displayLabel"
          valueKey="id"
          placeholder="Select item"
          nestedData
          isClearable
          onChangeHandler={(option) => {
            // Keep a description that came from the picked Purchase
            // Requisition when the product has none of its own.
            if (option?.description || !watchItems?.[index]?.description) {
              setValue(`items.${index}.description`, option?.description ?? '');
            }
            setValue(`items.${index}.uomId`, option?.uomId ?? '');
            setValue(`items.${index}.uomName`, option?.uomName ?? '');
          }}
        />
      );
    }
  },
  {
    label: 'Item Description',
    key: 'description',
    style: { minWidth: '260px' },
    render: (_value, row) => watchItems?.[getRowIndex(row)]?.description || '-'
  },
  {
    label: 'UOM *',
    key: 'uomName',
    className: 'text-center',
    render: (_value, row) => {
      const index = getRowIndex(row);
      const uomError = errors?.items?.[index]?.uomId?.message;

      return (
        <>
          {watchItems?.[index]?.uomName || '-'}
          {uomError && (
            <small className="d-block text-danger">{uomError}</small>
          )}
        </>
      );
    }
  },
  {
    label: 'Quantity *',
    key: 'quantity',
    style: { minWidth: '110px', maxWidth: '110px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="quantityStepper"
        name={`items.${getRowIndex(row)}.quantity`}
        min={1}
      />
    )
  },
  {
    label: 'Est. Unit Price *',
    key: 'estUnitPrice',
    style: { minWidth: '110px', maxWidth: '130px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="number"
        name={`items.${getRowIndex(row)}.estUnitPrice`}
        placeholder="0.00"
        onKeyPress={allowOnlyNumber}
        onChangeCustom={handleDecimalInputs}
        nestedData
      />
    )
  },
  {
    label: 'Est. Total',
    key: 'estAmount',
    className: 'text-end',
    style: { minWidth: '90px', maxWidth: '110px' },
    render: (_value, row) => amountFormatter(getRowTotal(getRowIndex(row)))
  },
  {
    label: 'Remarks',
    key: 'remarks',
    style: { minWidth: '120px', maxWidth: '150px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.remarks`}
        placeholder="Size, colour, spec..."
        maxLength={255}
      />
    )
  },
  {
    label: '',
    key: 'action',
    style: { width: '100px' },
    render: (_value, row) => (
      <div className="d-flex justify-content-center align-items-center gap-2">
        <button
          type="button"
          className="bg-white p-0"
          title="Remove"
          disabled={!canRemove}
          onClick={() => onRemove(getRowIndex(row))}>
          <MdRemoveCircle
            style={{
              fontSize: '30px',
              color: canRemove ? 'red' : 'gray'
            }}
          />
        </button>

        <button
          type="button"
          className="bg-white p-0"
          title="Add"
          onClick={() => onAppend()}>
          <MdAddCircle
            style={{
              width: '30px',
              height: '30px',
              color: 'green'
            }}
          />
        </button>
      </div>
    )
  }
];
