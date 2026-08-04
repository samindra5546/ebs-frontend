/**
 * Debit/credit ordering for voucher transaction rows.
 *
 * Lives here rather than in `VoucherTypeParticularMapCreate.jsx` (where it used
 * to be exported from) for two reasons:
 *  - `InvoiceCommonDetails` imports this while that page imports
 *    `InvoiceCommonDetails`, so the two formed an import cycle.
 *  - Five modules need this sorter; importing it from a page pulled the whole
 *    page component — and its yup/pdfmake/react-bootstrap graph — along with it.
 *
 * Keep this module a leaf: no imports from pages or components.
 */

/**
 * Which side of the ledger a row sits on.
 *
 * Three different row shapes reach this sorter and each names it differently:
 *  - `isDebit`        - the voucher-type/COA mapping screen's own config
 *  - `isDebitAmount`  - rows already enriched for display (VoucherTypeParticular
 *                       MapCreate's `transactionDataTransform`,
 *                       DepreciationSchedulerInfo)
 *  - `drCrAmount`     - RAW voucher details from the API, which carry NEITHER
 *                       flag; the side is the sign of the single signed amount
 *                       (Debit positive, Credit negative).
 *
 * The raw case is why the debit/credit split used to be a silent no-op on every
 * voucher-detail view: `item?.isDebit` was undefined for all of them, so every
 * row fell into `creditItems` and the concat returned the original order.
 */
const isDebitRow = (item) => {
  if (typeof item?.isDebit === 'boolean') return item.isDebit;
  if (typeof item?.isDebitAmount === 'boolean') return item.isDebitAmount;
  return Number(item?.drCrAmount) > 0;
};

/**
 * Debit rows first, then credit rows, each block sorted by `sortBy`.
 *
 * `serialNo` is REWRITTEN to the row's position in the returned order. Callers
 * that display `index + 1` are unaffected, but anything reading `serialNo`
 * would otherwise show the pre-sort numbering (1, 3, 2) next to re-ordered
 * rows. Renumbering is done on copies - the caller's objects are not mutated.
 */
export const orderTransactionDataWithSorting = (
  data = [],
  sortBy = 'accountParticular'
) => {
  if (!Array.isArray(data)) return [];
  const debitItems = [];
  const creditItems = [];
  for (const item of data) {
    if (isDebitRow(item)) debitItems.push(item);
    else creditItems.push(item);
  }

  const sortByVoucherCode = (a, b) => {
    const valA = a?.[sortBy];
    const valB = b?.[sortBy];

    // If both values are numbers → numeric sort
    if (typeof valA === 'number' && typeof valB === 'number') {
      return valA - valB;
    }

    // Otherwise → string sort
    return `${valA ?? ''}`.localeCompare(`${valB ?? ''}`);
  };

  const orderedDebitItems = debitItems?.sort(sortByVoucherCode);
  const orderedCreditItems = creditItems?.sort(sortByVoucherCode);

  return [...orderedDebitItems, ...orderedCreditItems].map((item, index) => ({
    ...item,
    serialNo: index + 1
  }));
};
