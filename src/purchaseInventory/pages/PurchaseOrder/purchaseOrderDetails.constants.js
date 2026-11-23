// --- other modules ---
import { format } from '@/shared/utils/dateFns';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { PURCHASE_ORDER_STATUS } from './purchaseOrderStatus';

export const show = (value) => (value === 0 || value ? value : '-');

export const dateRender = (value) =>
  value ? format(new Date(value), 'dd-MMM-yyyy') : '-';

const toAmount = (value) => parseFloat(value) || 0;

const formatPercent = (value) => `${amountFormatter(value)}%`;

export const TERMS_FIELDS = [
  { label: 'Payment Terms', key: 'paymentTerm' },
  { label: 'Delivery Time', key: 'deliveryDays' },
  { label: 'Warranty', key: 'guaranteeWarranty' },
  { label: 'Transport Cost', key: 'transportCost' },
  { label: 'Transport Mode', key: 'transportMode' },
  { label: 'Offer Validity', key: 'offerValidity' },
  { label: 'AIT', key: 'aitStatus', percentKey: 'aitPercent' },
  { label: 'VAT', key: 'vatStatus', percentKey: 'vatPercent' },
  { label: 'Delivery Charge', key: 'deliveryChargeStatus' },
  { label: 'Partial Delivery', key: 'partialDelivery' },
  { label: 'Delivery Mode', key: 'deliveryMode' },
  { label: 'Payment Mode', key: 'paymentMode' },
  { label: 'Contact Person (Plant)', key: 'contactPersonPlant' },
  { label: 'Work Completion Period', key: 'workCompletionPeriod' },
  { label: 'Scope of Service', key: 'scopeOfService' },
  { label: 'Service Location', key: 'serviceLocation' },
  { label: 'Replacement Policy', key: 'replacementPolicy' },
  { label: 'Liquidated Damages', key: 'liquidatedDamages' },
  { label: 'PO Cancellation Rights', key: 'poCancellationRights' },
  { label: 'Other Conditions', key: 'othersTerms' }
];

const formatTermValue = (raw, type) => {
  if (type === 'amount') return amountFormatter(raw);
  if (type === 'percent') return formatPercent(raw);
  return raw;
};

export const buildTermsList = (terms = {}) =>
  TERMS_FIELDS.map(({ label, key, type, percentKey }) => {
    const raw = terms?.[key];
    if (raw === null || raw === undefined || raw === '') return null;
    if (type && toAmount(raw) === 0) return null;
    const value = formatTermValue(raw, type);
    const percent = percentKey ? terms?.[percentKey] : null;
    return {
      label,
      value:
        toAmount(percent) > 0 ? `${value} (${formatPercent(percent)})` : value
    };
  }).filter(Boolean);

export const itemDescription = (item = {}) =>
  item.description && item.description !== item.productName
    ? item.description
    : null;

export const isEmptyValue = (value) =>
  value === null ||
  value === undefined ||
  String(value).trim() === '' ||
  value === '-';

export const buildInfoColumns = (info = {}) => {
  const supplier = info.supplier ?? {};
  return {
    left: [
      ['PO No', info.poNo],
      ['Status', info.statusName],
      ['PO Date', dateRender(info.dateOrdered)],
      ['Expected Arrival', dateRender(info.expectedArrivalDate)],
      ['Requisition No', info.requisitionNo],
      ['RFQ No', info.rfqNo],
      ['CS No', info.csNo],
      ['Currency', info.currencyCode ?? info.currencyName]
    ].filter(([, value]) => !isEmptyValue(value)),
    right: [
      ['Supplier', supplier.companyName ?? info.supplierName],
      ['Representative', supplier.representative],
      ['Contact Number', supplier.contactNumber],
      ['Email', supplier.email],
      ['Supplier Address', supplier.address],
      ['Department', info.departmentName],
      ['Delivery Location', info.placeOfDelivery],
      ['Delivery Address', info.deliveryAddress]
    ].filter(([, value]) => !isEmptyValue(value))
  };
};

const withPercent = (label, percent) =>
  toAmount(percent) > 0 ? `${label} (${formatPercent(percent)})` : label;

export const buildTotalsRows = (info = {}) => {
  const terms = info.terms ?? {};
  const optional = (label, value) =>
    toAmount(value) > 0 ? { label, value: toAmount(value) } : null;

  return [
    { label: 'Total Value', value: toAmount(info.totalValue) },
    { label: 'Discount', value: toAmount(info.discountAmount) },
    {
      label: withPercent('VAT', terms.vatPercent),
      value: toAmount(info.vatAmount)
    },
    optional(withPercent('AIT', terms.aitPercent), info.aitAmount),
    optional('Other Cost', info.otherCost),
    optional('Transport Cost', info.transportCostAmount),
    optional('Delivery Charge', info.deliveryCharge),
    { label: 'Net Payable', value: toAmount(info.netPayable), bold: true }
  ].filter(Boolean);
};

export const isRejectedPurchaseOrder = (info = {}) =>
  Number(info.status) === PURCHASE_ORDER_STATUS.REJECTED ||
  info.statusName?.trim().toLowerCase() === 'rejected';

export const buildRejection = (info = {}) =>
  isRejectedPurchaseOrder(info)
    ? {
        title: [
          'Rejected',
          info.decidedByName && `by ${info.decidedByName}`,
          info.decidedDate && `on ${dateRender(info.decidedDate)}`
        ]
          .filter(Boolean)
          .join(' '),
        reason: show(info.approverRemarks)
      }
    : null;
