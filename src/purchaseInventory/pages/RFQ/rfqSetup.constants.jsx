// --- third-party packages ---
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { allowOnlyNumber } from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import { formatGroupedAmountInput } from '@requisition/components/requisition-creation/requisitionAmountInput';
import chipStyles from '@requisition/components/requisition-dashboard/RequisitionStatusChip.module.css';

// --- @purchaseInventory module ---
import {
  renderAmount,
  renderDate
} from '@purchaseInventory/Utils/listRenderers';

// --- local ---
import RfqItemDescriptionCell from './RfqItemDescriptionCell';

// `CommonInputFields` looks errors up flat, which a dotted array path never
// matches, so a row's message is read out of the nested tree here.
const RowError = ({ errors, index, field }) => {
  const message = errors?.items?.[index]?.[field]?.message;
  return message ? <div className="text-danger">{message}</div> : null;
};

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

// "2 mail(s) not sent": vendors whose mail has not gone out yet (the backend
// only counts them for a Sent RFQ). Red once any of them failed or has no
// e-mail address, amber while they are just pending. At 0 pending, a green
// "All mail sent" - but only for a Sent RFQ: a Draft/Rejected one also reports
// 0 because the backend does not count it, and nothing has gone out for it.
const renderRfqMailStatus = (_value, item) => {
  const pendingMails = Number(item?.emailPendingCount) || 0;
  if (pendingMails <= 0) {
    const isSent = String(item?.statusName ?? '').trim().toLowerCase() === 'sent';
    if (!isSent) return '-';
    return (
      <span className="badge bg-success" data-testid="rfq-mail-all-sent">
        All mail sent
      </span>
    );
  }

  const failedMails = Number(item?.emailFailedCount) || 0;
  return (
    <span
      className={`badge ${failedMails > 0 ? 'bg-danger' : 'bg-warning text-dark'}`}
      data-testid="rfq-mail-pending">
      {pendingMails} mail(s) not sent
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
  },
  {
    label: 'Mail',
    key: 'emailPendingCount',
    className: 'text-center',
    render: renderRfqMailStatus
  }
];

export const getRfqSearchFields = ({
  currencyOptions = [],
  supplierOptions = [],
  statusOptions = []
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
  // Currency filter hidden for now (kept so it can be switched back on).
  // {
  //   label: 'Currency',
  //   name: 'currencyCode',
  //   type: 'dropdown',
  //   options: currencyOptions,
  //   dataLabel: 'code',
  //   dataValue: 'code',
  //   placeholder: 'Select Currency',
  //   isSearchable: true
  // },
  {
    label: 'Status',
    name: 'status',
    type: 'dropdown',
    options: statusOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Status'
  },
  { label: 'From Date', name: 'fromDate', type: 'datePicker' },
  { label: 'To Date', name: 'toDate', type: 'datePicker' }
];

// ---------------------------------------------------------------------------
// Create / update form
// ---------------------------------------------------------------------------

// Row form fields. `productLabel` / `productSearch` are UI-only (the product
// picker's text) and `specification` has no RFQ API field yet: none of the
// three is sent - the submit builder names every key it sends.
export const EMPTY_ITEM = {
  productId: '',
  productLabel: '',
  productSearch: '',
  description: '',
  specification: '',
  unit: '',
  uomId: '',
  quantity: 1,
  unitPrice: '',
  remarks: ''
};

export const buildRfqEmptyValues = () => ({
  rfqNo: '',
  // Several Purchase Requisitions can be picked: an array of {label, value}
  // options, joined into the payload's `requisitionNos` string on submit.
  requisitionNos: [],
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
    type: 'searchableMultiselectDropdown',
    options: requisitionOptions,
    // Several requisitions can be picked; the table lists the lines of every
    // one of them. Label and value are the requisition code (the payload's
    // `requisitionNos` is those codes, comma-separated).
    onChangeCustom: onRequisitionChange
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

// Same columns, widths and cell controls as the requisition-creation details
// table (requisitionDetailHeadings.jsx), plus Remarks. `isLocked` is true while
// a Purchase Requisition is picked: its lines are shown read-only.
export const getRfqItemHeadings = ({
  control,
  errors,
  uomOptions,
  getRowIndex,
  getRowTotal,
  setValue,
  watchItems,
  onRemove,
  onAppend,
  canRemove,
  isLocked
}) => [
  {
    label: 'Item Description *',
    key: 'description',
    style: { minWidth: '200px' },
    render: (_value, row) => (
      <RfqItemDescriptionCell
        control={control}
        errors={errors}
        index={getRowIndex(row)}
        setValue={setValue}
        disabled={isLocked}
      />
    )
  },
  {
    label: 'Specification',
    key: 'specification',
    style: { minWidth: '140px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        type="text"
        name={`items.${getRowIndex(row)}.specification`}
        errors={{}}
        disabled={isLocked}
        noBottomMargin
      />
    )
  },
  {
    label: 'Quantity *',
    key: 'quantity',
    style: { minWidth: '150px', maxWidth: '150px' },
    render: (_value, row) => {
      const index = getRowIndex(row);
      return (
        <>
          <CommonInputFields
            control={control}
            type="quantityStepper"
            name={`items.${index}.quantity`}
            errors={{}}
            min={1}
            disabled={isLocked}
            noBottomMargin
          />
          <RowError errors={errors} index={index} field="quantity" />
        </>
      );
    }
  },
  {
    label: 'Unit *',
    key: 'unit',
    style: { minWidth: '120px', maxWidth: '120px' },
    render: (_value, row) => {
      const index = getRowIndex(row);
      const unitName = watchItems?.[index]?.unit;
      // The requisition keeps a unit as free text. One that is not in the UOM
      // list is still listed, so the cell always shows what came in (it has
      // no id, so validation asks for a real unit).
      const rowUnitOptions =
        unitName && !uomOptions.some((uom) => uom?.name === unitName)
          ? [...uomOptions, { id: '', name: unitName }]
          : uomOptions;

      return (
        <>
          <CommonInputFields
            control={control}
            type="searchableDropdown"
            name={`items.${index}.unit`}
            errors={{}}
            options={rowUnitOptions}
            labelKey="name"
            valueKey="name"
            placeholder="Select"
            // The searchable dropdown only honours `readOnly`, not `disabled`.
            // A unit with no UOM id (not in the list) stays editable even
            // while the table is locked, so it can be fixed.
            readOnly={isLocked && Boolean(watchItems?.[index]?.uomId)}
            onChangeHandler={(option) =>
              setValue(`items.${index}.uomId`, option?.id ?? '')
            }
            noBottomMargin
          />
          <RowError errors={errors} index={index} field="unit" />
        </>
      );
    }
  },
  {
    label: 'Est. Unit Price *',
    key: 'unitPrice',
    style: { minWidth: '150px', maxWidth: '150px' },
    render: (_value, row) => {
      const index = getRowIndex(row);
      return (
        <>
          <CommonInputFields
            control={control}
            // 'text' + groupSeparatedAmount: the established grouped-money
            // input (a native number input rejects "1,234.56").
            type="text"
            name={`items.${index}.unitPrice`}
            errors={{}}
            groupSeparatedAmount
            style={{ textAlign: 'right', minHeight: '2.7rem' }}
            onKeyPress={allowOnlyNumber}
            onChangeCustom={formatGroupedAmountInput}
            disabled={isLocked}
            noBottomMargin
          />
          <RowError errors={errors} index={index} field="unitPrice" />
        </>
      );
    }
  },
  {
    label: 'Est. Total',
    key: 'amount',
    style: { minWidth: '150px', maxWidth: '150px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        // Display-only: the grand-total treatment (see requisition's
        // AmountCell) - 'text' so the formatted string survives.
        type="text"
        name={`items.${getRowIndex(row)}.amount`}
        errors={{}}
        disabled
        style={{ textAlign: 'right', minHeight: '2.7rem' }}
        value={amountFormatter(getRowTotal(getRowIndex(row)))}
        noBottomMargin
      />
    )
  },
  {
    label: 'Remarks',
    key: 'remarks',
    style: { minWidth: '120px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        type="text"
        name={`items.${getRowIndex(row)}.remarks`}
        errors={{}}
        maxLength={255}
        disabled={isLocked}
        noBottomMargin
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
          className="bg-transparent border-0 p-0"
          title="Remove"
          disabled={!canRemove || isLocked}
          onClick={() => onRemove(getRowIndex(row))}>
          <MdRemoveCircle
            style={{
              fontSize: '30px',
              // Same as requisition-creation: grey only when it cannot remove
              // (one row left). Locked keeps the colours, just dimmed.
              color: canRemove ? 'red' : 'gray',
              opacity: isLocked ? 0.5 : 1
            }}
          />
        </button>

        <button
          type="button"
          className="bg-transparent border-0 p-0"
          title="Add"
          disabled={isLocked}
          onClick={() => onAppend()}>
          <MdAddCircle
            style={{
              width: '30px',
              height: '30px',
              color: 'green',
              opacity: isLocked ? 0.5 : 1
            }}
          />
        </button>
      </div>
    )
  }
];
