// --- @accounting module ---
import { orderTransactionDataWithSorting } from '@accounting/utils/orderTransactionData';
import { postingKeyTypes } from '@accounting/utils/constants';

// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';

/**
 * Shared data prep for the "Existing Invoice Preview" both ACC Integration map
 * screens render - VoucherTypeParticularMapCreate (particular -> GL) and
 * VoucherWiseGLmap (voucher type -> GL).
 *
 * The two read different endpoints but feed the SAME `InvoiceCommonDetails`,
 * which means the same row shape. Kept in one place so the preview cannot say
 * one thing on one screen and another on the other - the divergent-duplicate
 * failure this repo has hit before.
 */

/**
 * Placeholder voucher header for a preview with no real voucher behind it.
 *
 * A FACTORY, not a constant: a module-level `new Date()` freezes at import, so
 * a tab left open across midnight would keep showing the day it loaded.
 */
export const buildPreviewInvoiceProps = () => ({
  isReport: true,
  transNo: 'XXXX-XXXX',
  transDate: new Date(),
  cModuleWiseTransactionDetails: [],
  totalDrCrAmount: 0,
  entryUser: 'XXXX XXXX',
  postingUser: 'XXXX XXXX',
  entryDate: new Date(),
  postingDate: new Date(),
  genParticularValue: 'XXXX XXXXX XXXXX XX XXXXXXXX',
  voucherCategoryName: 'XXXX',
  postingStatus: false
});

/**
 * Labels the Dr./Cr. amount columns in the preview table AND the PDF.
 *
 * Must be passed as `voucherInfo`, NOT spread in at the top level - both
 * consumers read it out of a `voucherInfo` OBJECT:
 *   InvoiceCommonDetails  top-level props are only isReport, disabledNarration,
 *                         register, genParticularValue, voucherInfo,
 *                         cModuleWiseTransactionDetails
 *   transactionPDFMaker   takes only { voucherInfo, voucherDetails }
 * so a top-level `currencyInformationCode` is silently discarded.
 *
 * `getActiveBranch()` rather than `useBranchContext()`: BranchProvider is
 * mounted inside NavigationPanels, so pages read the branch straight from
 * localStorage - the convention every other accounting page follows, and the
 * same value the provider itself reads. The branch carries `currencyCode` and
 * no symbol; InvoiceCommonDetails derives the symbol from the code
 * (currencyCatalog.js), so passing the code alone is the whole contract.
 *
 * Carries ONLY the currency, deliberately: every other key falls back to its
 * own default, which is what keeps the preview looking as it does.
 */
export const buildPreviewVoucherInfo = () => ({
  currencyInformationCode: getActiveBranch()?.currencyCode?.toUpperCase() ?? ''
});

/**
 * Splits a "(number) name" default-value label into its two halves.
 *
 * No `\s*` before the trailing `(.*)` - an adjacent `\s*`/`.*` pair both match
 * whitespace, the overlapping-quantifier shape SonarCube flags as
 * super-linear. Capturing everything after `)` and trimming it afterward is
 * equivalent without the ambiguity.
 */
export const accountInfo = (str) => {
  if (!str) return { accNumber: '', accName: '' };

  const match = str.match(/^\(([^)]+)\)(.*)$/);
  if (!match) return { accNumber: '', accName: str };

  const [, number, name] = match;
  return { accNumber: number, accName: name.trim() };
};

/**
 * A map API row -> the row shape `InvoiceCommonDetails` and `transactionPDFMaker`
 * read.
 *
 * `sortKey` is the only difference between the two screens: the particular map
 * orders by `voucherParticularName`, and a caller with another natural order
 * passes its own. Pass null to keep the API's order.
 */
export const transactionDataTransform = (
  data,
  dimensionFields = [],
  sortKey = null
) => {
  if (!Array.isArray(data)) return [];

  const orderedData = sortKey
    ? orderTransactionDataWithSorting(data, sortKey)
    : data;

  return (orderedData || []).map((item) => {
    const isDebitAmount = item?.isDebit;
    const account = item?.reconGlForName
      ? accountInfo(item?.defaultValueName)
      : {};

    const fallback = (type) => type.toUpperCase();

    const dimensionNameFields = {};
    dimensionFields.forEach((dim) => {
      dimensionNameFields[dim.displayFieldNameKey] =
        item?.dimensionItem?.[dim.id]?.name ?? '';
    });

    const dimensionNamesOrdered = dimensionFields
      .map((dim) => item?.dimensionItem?.[dim.id]?.name)
      .filter(Boolean);

    return {
      ...item,
      ...dimensionNameFields,
      dimensionNamesOrdered,
      accName: item?.accountName,
      accNo: item?.accountNo,

      // Every party field `accountNameNumberMapOnView` can ask for is emitted
      // below, one pair per posting key type - the preview's Sub Ledger cell
      // goes through `getSCEIndicator`, which looks the pair up by
      // `postingKeyType` and reads those two keys off this row. A type whose
      // pair is missing renders BLANK rather than the placeholder, which is
      // what Employee (6) and Feeder (7) did until they were added. Gateway (5)
      // needs no pair of its own - the map points it at the bank fields.
      //
      // So: adding a posting key type to that map means adding its pair here.
      postingKeyType: item?.reconGlForName
        ? postingKeyTypes[item?.reconGlForName]
        : 4,
      isDebitAmount,
      accountParticular: item?.accountCode || '',
      bankAccountName: account.accName || fallback('bank account name'),
      bankAccountNo: account.accNumber || fallback('bank account number'),
      customerName: account.accName || fallback('customer account name'),
      customerCode: account.accNumber || fallback('customer account number'),
      supplierName: account.accName || fallback('supplier account name'),
      supplierCode: account.accNumber || fallback('supplier account number'),
      employeeName: account.accName || fallback('employee account name'),
      employeeCode: account.accNumber || fallback('employee account number'),
      feederName: account.accName || fallback('feeder account name'),
      feederCode: account.accNumber || fallback('feeder account number'),
      chartofAccountName: item?.accountName || fallback('gl account name'),
      chartOfAccountNo: item?.accountNo || fallback('gl account number')
    };
  });
};
