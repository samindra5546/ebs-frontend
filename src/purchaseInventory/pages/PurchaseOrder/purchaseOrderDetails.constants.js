// Reuses the same option lists the create/modify dropdowns are built from, so the
// value -> label mapping can never drift between the two pages. Each of these
// options lists comes from its own PurchaseCommonDropdown API, matched on
// numeric id.
const formatFromOptions =
  (options, valueKey = 'value') =>
  (value) => {
    if (value === null || value === undefined || value === '') return value;
    return (
      options.find((opt) => opt[valueKey]?.toString() === value?.toString())
        ?.name ?? value
    );
  };

export const getTermsFields = ({
  deliveryModeOptions = [],
  partialDeliveryOptions = [],
  paymentModeOptions = [],
  transportCostOptions = [],
  vatStatusOptions = [],
  aitStatusOptions = []
} = {}) => {
  const formatDeliveryMode = formatFromOptions(deliveryModeOptions, 'code');
  const formatPartialDelivery = formatFromOptions(partialDeliveryOptions, 'id');
  const formatPaymentMode = formatFromOptions(paymentModeOptions, 'code');
  const formatTransportCost = formatFromOptions(transportCostOptions, 'id');
  const formatVatStatus = formatFromOptions(vatStatusOptions, 'id');
  const formatAitStatus = formatFromOptions(aitStatusOptions, 'id');

  return [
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
      formatValue: formatVatStatus
    },
    { label: 'VAT %', key: 'vatPercent' },
    { label: 'VAT Amount', key: 'vatAmount', isAmount: true },
    {
      label: 'AIT Status',
      key: 'aitStatus',
      formatValue: formatAitStatus
    },
    { label: 'AIT %', key: 'aitPercent' },
    { label: 'AIT Amount', key: 'aitAmount', isAmount: true },
    { label: 'Guarantee / Warranty', key: 'guaranteeWarranty' },
    { label: 'Liquidated Damages', key: 'liquidatedDamages' },
    { label: 'Replacement Policy', key: 'replacementPolicy' },
    { label: 'PO Cancellation Rights', key: 'poCancellationRights' },
    { label: 'Others Terms', key: 'othersTerms' }
  ];
};
