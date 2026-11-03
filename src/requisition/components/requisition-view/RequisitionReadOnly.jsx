// --- other modules ---
import { formatDateWithTime12H } from '@/utilities/dateFormatter';
import CommonTable from '@accounting/components/common/CommonTable';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import RequisitionViewDetails from './RequisitionViewDetails';
import styles from './requisitionReadOnly.module.css';

// Wrap long text instead of the table's one-line default.
const WRAP = { whiteSpace: 'normal', minWidth: '14rem' };

const formatQuantity = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(2) : (value ?? '');
};

// Pill colour by the status NAME (the backend's text, as the table shows it).
// "Sent For Approval" contains "approv", so it is matched before Approved.
const STATUS_TONES = [
  ['reject', 'danger'],
  ['back', 'warning'],
  ['for approval', 'info'],
  ['approv', 'success']
];

const statusTone = (name) =>
  STATUS_TONES.find(([keyword]) =>
    String(name ?? '')
      .toLowerCase()
      .includes(keyword)
  )?.[1] ?? 'muted';

const REMARK_HEADINGS = [
  {
    label: 'Review Date',
    key: 'createdDate',
    render: (value) => formatDateWithTime12H(value)
  },
  { label: 'Name', key: 'approverName' },
  { label: 'Mail', key: 'approverMail' },
  {
    label: 'Remarks',
    key: 'approverRemarks',
    style: WRAP,
    render: (value) => value || '-'
  },
  {
    label: 'Status',
    key: 'approverStatusName',
    className: 'text-center',
    render: (value) =>
      value ? (
        <span className={`odoo-badge odoo-badge--${statusTone(value)}`}>
          {value}
        </span>
      ) : (
        '-'
      )
  }
];

/**
 * A saved requisition, read-only - the one layout View and Approval share
 * (create and edit share the form). `children` renders after it: Approval puts
 * the approver's remarks and decision buttons there.
 *
 * Every row is in the branch's currency (the form gives no per-row choice), so
 * the code is shown once, in the price headers, rather than in a column.
 */
export default function RequisitionReadOnly({
  requisitionData,
  requisitionTypes,
  priorities,
  approvers,
  notifyTo,
  currencyCode,
  children
}) {
  const details = requisitionData?.requisitionDetails ?? [];
  const remarks = requisitionData?.requisitionApproverRemarks ?? [];

  const grandTotal = details.reduce((total, row) => {
    const amount = Number(row?.amount);
    return Number.isNaN(amount) ? total : total + amount;
  }, 0);

  const inCurrency = (label) =>
    currencyCode ? `${label} (${currencyCode})` : label;

  const detailHeadings = [
    { label: 'Item Description', key: 'itemDescription', style: WRAP },
    {
      label: 'Specification',
      key: 'specification',
      style: WRAP,
      render: (value) => value || '-'
    },
    {
      label: 'Quantity',
      key: 'quantity',
      className: 'text-end',
      render: formatQuantity
    },
    { label: 'Unit', key: 'unit' },
    {
      label: inCurrency('Unit Price'),
      key: 'unitPrice',
      className: 'text-end',
      render: (value) => amountFormatter(value)
    },
    {
      label: inCurrency('Total Price'),
      key: 'amount',
      className: 'text-end',
      render: (value) => amountFormatter(value)
    }
  ];

  return (
    <div className={styles.stack}>
      <RequisitionViewDetails
        requisitionData={requisitionData}
        requisitionTypes={requisitionTypes}
        priorities={priorities}
        approvers={approvers}
        notifyTo={notifyTo}
      />

      {details.length > 0 && (
        <section aria-labelledby="requisition-items-title">
          <h5 id="requisition-items-title" className={styles.sectionTitle}>
            Requisition Details
          </h5>
          <CommonTable
            headings={detailHeadings}
            data={details}
            page={0}
            size={0}
            testId="requisition-items">
            {/* SL + 6 columns: the label spans SL..Unit Price. */}
            <tr className={styles.totalRow}>
              <td colSpan={detailHeadings.length} className="text-end">
                Grand Total
              </td>
              <td className="text-end">{amountFormatter(grandTotal)}</td>
            </tr>
          </CommonTable>
        </section>
      )}

      {remarks.length > 0 && (
        <section aria-labelledby="requisition-remarks-title">
          <h5 id="requisition-remarks-title" className={styles.sectionTitle}>
            Remarks
          </h5>
          <CommonTable
            headings={REMARK_HEADINGS}
            data={remarks}
            page={0}
            size={0}
            testId="requisition-remarks"
          />
        </section>
      )}

      {children}
    </div>
  );
}
