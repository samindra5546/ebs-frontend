import {
  TAX_INCLUSION_OPTIONS,
  PARTIAL_DELIVERY_OPTIONS,
  DELIVERY_MODE_OPTIONS,
  PAYMENT_MODE_OPTIONS
} from './purchaseOrderSetup.constants';

// Reuses the same option lists the create/modify dropdowns are built from, so the
// value -> label mapping can never drift between the two pages. Compared as strings
// since some option sets are numeric-valued (VAT/AIT/Partial Delivery/Transport Cost,
// per the backend DTO) and others are string-valued (Delivery Mode/Payment Mode).
const formatFromOptions = (options) => (value) => {
  if (value === null || value === undefined || value === '') return value;
  return (
    options.find((opt) => opt.value?.toString() === value?.toString())?.name ?? value
  );
};

const formatPartialDelivery = formatFromOptions(PARTIAL_DELIVERY_OPTIONS);
const formatDeliveryMode = formatFromOptions(DELIVERY_MODE_OPTIONS);
const formatTransportCost = formatFromOptions(TAX_INCLUSION_OPTIONS);
const formatPaymentMode = formatFromOptions(PAYMENT_MODE_OPTIONS);
const formatTaxInclusion = formatFromOptions(TAX_INCLUSION_OPTIONS);

export const TERMS_FIELDS = [
  { label: 'Delivery Days', key: 'deliveryDays' },
  {
    label: 'Partial Delivery',
    key: 'partialDelivery',
    formatValue: formatPartialDelivery
  },
  {
    label: 'Delivery Mode',
    key: 'deliveryMode',
    formatValue: formatDeliveryMode
  },
  { label: 'Contact Person (Plant)', key: 'contactPersonPlant' },
  { label: 'Place of Delivery', key: 'placeOfDelivery' },
  {
    label: 'Transport Cost',
    key: 'transportCost',
    formatValue: formatTransportCost
  },
  {
    label: 'Payment Mode',
    key: 'paymentMode',
    formatValue: formatPaymentMode
  },
  { label: 'Payment Term', key: 'paymentTerm' },
  { label: 'Work Completion Period', key: 'workCompletionPeriod' },
  { label: 'Scope of Service', key: 'scopeOfService' },
  { label: 'Service Location', key: 'serviceLocation' },
  {
    label: 'VAT Status',
    key: 'vatStatus',
    formatValue: formatTaxInclusion
  },
  { label: 'VAT %', key: 'vatPercent' },
  { label: 'VAT Amount', key: 'vatAmount', isAmount: true },
  {
    label: 'AIT Status',
    key: 'aitStatus',
    formatValue: formatTaxInclusion
  },
  { label: 'AIT %', key: 'aitPercent' },
  { label: 'AIT Amount', key: 'aitAmount', isAmount: true },
  { label: 'Guarantee / Warranty', key: 'guaranteeWarranty' },
  { label: 'Liquidated Damages', key: 'liquidatedDamages' },
  { label: 'Replacement Policy', key: 'replacementPolicy' },
  { label: 'PO Cancellation Rights', key: 'poCancellationRights' },
  { label: 'Others Terms', key: 'othersTerms' }
];
