// --- other modules ---
import { format } from '@/shared/utils/dateFns';
import amountFormatter from '@accounting/utils/other-text';

export const show = (value) => (value === 0 || value ? value : '-');

export const dateRender = (value) =>
  value ? format(new Date(value), 'dd/MM/yyyy') : '-';

const toAmount = (value) => parseFloat(value) || 0;

const formatPercent = (value) => `${amountFormatter(value)}%`;

export const TERMS_FIELDS = [
  { label: 'Payment Terms', key: 'paymentTerm' },
  { label: 'Delivery Time', key: 'deliveryDays' },
  { label: 'Warranty', key: 'guaranteeWarranty' },
  { label: 'Transport Cost', key: 'transportCost' },
  { label: 'Transport Cost Amount', key: 'transportCostAmount', type: 'amount' },
  { label: 'Transport Mode', key: 'transportMode' },
  { label: 'Offer Validity', key: 'offerValidity' },
  { label: 'AIT', key: 'aitStatus' },
  { label: 'AIT %', key: 'aitPercent', type: 'percent' },
  { label: 'VAT', key: 'vatStatus' },
  { label: 'VAT %', key: 'vatPercent', type: 'percent' },
  { label: 'Delivery Charge', key: 'deliveryChargeStatus' },
  { label: 'Delivery Charge Amount', key: 'deliveryCharge', type: 'amount' },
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
  TERMS_FIELDS.map(({ label, key, type }) => {
    const raw = terms?.[key];
    if (raw === null || raw === undefined || raw === '') return null;
    if (type && toAmount(raw) === 0) return null;
    return { label, value: formatTermValue(raw, type) };
  }).filter(Boolean);

export const buildHeaderInfo = (info = {}) => ({
  left: [
    { label: 'PO No', value: show(info.poNo) },
    { label: 'PO Date', value: dateRender(info.dateOrdered) },
    { label: 'Requisition No', value: show(info.requisitionNo) },
    { label: 'RFQ No', value: show(info.rfqNo) },
    { label: 'CS No', value: show(info.csNo) },
    { label: 'Cost Head', value: show(info.costHead) },
    { label: 'Remarks', value: show(info.remarks) }
  ],
  right: [
    { label: 'Status', value: show(info.statusName) },
    {
      label: 'Expected Arrival Date',
      value: dateRender(info.expectedArrivalDate)
    },
    { label: 'Delivery Location', value: show(info.placeOfDelivery) },
    { label: 'Delivery Address', value: show(info.deliveryAddress) },
    { label: 'Currency', value: show(info.currencyName) },
    { label: 'Budget Balance', value: amountFormatter(info.budgetBalance) }
  ]
});

const withPercent = (label, percent) =>
  toAmount(percent) > 0 ? `${label} (${formatPercent(percent)})` : label;

export const buildTotalsRows = (info = {}) => {
  const terms = info.terms ?? {};
  return [
    { label: 'Total Price', value: toAmount(info.totalValue) },
    { label: 'Discount', value: toAmount(info.discountAmount) },
    { label: 'Other Cost', value: toAmount(info.otherCost) },
    {
      label: withPercent('VAT', terms.vatPercent),
      value: toAmount(info.vatAmount)
    },
    {
      label: withPercent('AIT', terms.aitPercent),
      value: toAmount(info.aitAmount)
    },
    { label: 'Grand Total Price', value: toAmount(info.grandTotal), bold: true },
    { label: 'Transport Cost', value: toAmount(info.transportCostAmount) },
    { label: 'Delivery Charge', value: toAmount(info.deliveryCharge) },
    { label: 'Net Payable', value: toAmount(info.netPayable), bold: true }
  ];
};
