// GetForPrint's `terms` object already returns fully-resolved display strings
// (not IDs), so unlike the create/modify form's getTermsFields, there is no
// dropdown-options lookup needed here — just label -> key pairs in display
// order, matching the "Terms & Condition for Local Purchase" reference layout.
export const TERMS_FIELDS = [
  { label: 'Delivery Days', key: 'deliveryDays' },
  { label: 'Partial Delivery', key: 'partialDelivery' },
  { label: 'Delivery Mode', key: 'deliveryMode' },
  { label: 'Contact Person (Plant)', key: 'contactPersonPlant' },
  { label: 'Transport Cost', key: 'transportCost' },
  { label: 'Payment Mode', key: 'paymentMode' },
  { label: 'Payment Term', key: 'paymentTerm' },
  { label: 'Work Completion Period', key: 'workCompletionPeriod' },
  { label: 'Scope of Service', key: 'scopeOfService' },
  { label: 'Service Location', key: 'serviceLocation' },
  { label: 'VAT', key: 'vatStatus' },
  { label: 'VAT %', key: 'vatPercent' },
  { label: 'VAT Amount', key: 'vatAmount', isAmount: true },
  { label: 'AIT', key: 'aitStatus' },
  { label: 'AIT %', key: 'aitPercent' },
  { label: 'AIT Amount', key: 'aitAmount', isAmount: true },
  { label: 'Guarantee / Warranty', key: 'guaranteeWarranty' },
  { label: 'Liquidated Damages', key: 'liquidatedDamages' },
  { label: 'Replacement Policy', key: 'replacementPolicy' },
  { label: 'PO Cancellation Rights', key: 'poCancellationRights' },
  { label: 'Others Terms', key: 'othersTerms' }
];

export const buildTermsList = (terms = {}, amountFormatter) =>
  TERMS_FIELDS.map(({ label, key, isAmount }) => {
    const raw = terms?.[key];
    if (raw === null || raw === undefined || raw === '') return null;
    return { label, value: isAmount ? amountFormatter(raw) : raw };
  }).filter(Boolean);
