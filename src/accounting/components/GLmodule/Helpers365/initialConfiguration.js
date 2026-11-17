// --- @accounting module ---
import { postingKeyTypesMap } from '@accounting/utils/constants';

// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import { DEFAULT_RATE_TYPE_ID } from './rateInformation';

const branch = getActiveBranch();

export const isBankVoucherCode = (code) =>
  String(code ?? '').trim().toLowerCase() ===
  postingKeyTypesMap.get(3).toLowerCase();

export const defaultRowIsIgnore = (voucherCategoryCode) =>
  !isBankVoucherCode(voucherCategoryCode);

//------------------- BATCH VOUCHER SETUP -------------------

// single transaction set either Dr or Cr or both
export const singleTransaction = {
  chartofAccountId: null, // coa
  customerId: null,
  supplierId: null,
  bankAccountId: null,
  employeeId: null,
  feederId: null,
  reconGlId: null, // coa -> reconGlId
  drCrAmount: 0,
  drAmount: null,
  crAmount: null,
  accountParticular: '', // remarks/note
  reference: '', // row-level reference note
  budgetAmount: '0.00', // disabled

  // UI-only: 'dr' | 'cr' | null. Set when `+ Row` pre-fills the balancing
  // amount on a new row, marking that amount as a *suggestion* the user has
  // not committed to yet - which is what keeps the opposite side editable
  // instead of immediately locking it under the Dr-XOR-Cr rule. Cleared as
  // soon as the user types into either amount cell. Never sent to the
  // backend: mapTransactionsForApi whitelists fields by destructuring, so
  // anything not named there is dropped.
  suggestedSide: null,

  // Excluded from tax by default (business rule, 2026-10-03). The row's
  // "Incl. Tax" box shows the inverse, so it starts unchecked; only a user
  // ticking it sends isIgnore: false. Shared with journalDetailSingleRow below.
  isIgnore: true,
  attachment: []
};

/**
 * Today, as a fresh Date on every call.
 *
 * Batch Date and Voucher Date default to today as a REAL value: it is the
 * date almost every voucher is booked on. (This originally mirrored
 * AccDatePickerController's placeholder, which used to display today and so
 * made users click the date the field already appeared to hold. That
 * placeholder is now a format hint - "DD MMM YYYY" - so an empty date field no
 * longer looks filled; a genuine default like this one is the only way a date
 * field starts populated.)
 *
 * The cheque dates are the exception and stay empty - see buildNewVoucher().
 *
 * Deliberately a function, not a module-level `const today = new Date()`: a
 * constant is evaluated once at import, so a tab left open across midnight (or
 * a voucher appended / a form cleared hours into a session) would seed
 * yesterday's date. Call it at the moment the value is needed.
 */
export const getToday = () => new Date();

export const newVoucher = [
  {
    referenceCode: '',
    isIgnore: false,
    purchaseOrderNumber: '',
    paymentMode: '',
    genParticular: '',
    voucherCode: '', //auto-generated
    transDate: '',
    voucherCategoryId: null,
    currencyInformationId: 1,
    requisitionNo: null,
    currencyCode: branch?.currencyCode,

    // Rate Type defaults to Bank; useVoucherRateFields.js remaps this to the
    // real Bank id once GetDropdownForRateTypes resolves, and pins it there
    // when the company has no IATA rates. `rates` is keyed by currency id and
    // auto-filled from GetConversionRate - see rateInformation.js's RATES_FIELD
    // for why it is one object rather than flat per-currency fields.
    rateType: DEFAULT_RATE_TYPE_ID,
    isRateModified: false,
    rates: {},

    // baseCurrency: null,
    // periodId: null,
    // bookingCode: null,
    // paymentGatewayTrackingId: null,
    // isAutoPosted: false,
    // budgetAmount: '0.00',

    moduleWiseTransactionDetails: [{ ...singleTransaction }]
  }
];

//multiple voucher forms
export const multiFormInitialValue = {
  batchDate: new Date(),
  batchReference: '',
  moduleWiseTransactions: [...newVoucher]
};

/**
 * One blank voucher with its Voucher Date pre-selected to today. Used for both
 * the batch form's first voucher and every `+ Voucher` append, so a voucher
 * added mid-session gets the current date rather than the import-time one.
 *
 * Cheque Pass/Expired Date are DELIBERATELY left unset. They were briefly
 * seeded to today too, but a pre-filled cheque date reads as a real value the
 * user has agreed to rather than a placeholder, which is misleading on the many
 * bank vouchers that carry no cheque at all. Leaving them empty also lets them
 * act as part of the "has the user engaged with the cheque section" signal -
 * see CHEQUE_FIELD_NAMES in voucherSections.js.
 */
export const buildNewVoucher = () => ({
  ...newVoucher[0],
  transDate: getToday(),
  // fresh row array - the base object's nested array is shared by reference
  moduleWiseTransactionDetails: [{ ...singleTransaction }]
});

export const buildMultiFormInitialValue = () => ({
  ...multiFormInitialValue,
  batchDate: getToday(),
  moduleWiseTransactions: [buildNewVoucher()]
});

export const buildDimensionNamesOrdered = (
  dimensionItem,
  dimensionFields = []
) => {
  if (!dimensionItem) return [];

  let parsed = dimensionItem;
  if (typeof dimensionItem === 'string') {
    try {
      parsed = JSON.parse(dimensionItem);
    } catch {
      return [];
    }
  }

  return dimensionFields.map((dim) => parsed?.[dim?.id]?.name).filter(Boolean);
};

/**
 * A row's dimension selections as `{ [dimensionId]: { id, name } }`.
 *
 * `fillDimensionIds` - flat mode only (useCompanyDimensions' flatDimensionIds):
 * every company dimension in chain order. When the row has at least one
 * dimension selected, each dimension it left empty is sent as
 * `{ id: null, name: null }`, so the dimension chain travels whole even though
 * the items are not mapped to each other. Without it (linked mode) empty
 * dimensions are left out, as before. A row with nothing selected is `{}`
 * either way.
 */
// Company dimension ids are GUIDs. Anything else after `dimension_` is not a
// dimension - see buildDimensionItem.
const DIMENSION_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const buildDimensionItem = (
  item,
  prefix = '',
  fillDimensionIds = null
) => {
  const dimensionItem = {};

  Object.keys(item).forEach((key) => {
    const dimensionPrefix = `${prefix}dimension_`;

    // skip non-dimensions and _name fields
    if (!key.startsWith(dimensionPrefix) || key.endsWith('_name')) {
      return;
    }

    const value = item[key];

    if (!value) return;

    const dimensionId = key.replace(dimensionPrefix, '');

    // Only a real dimension id becomes a payload key (2026-11-15). The batch
    // Account Details clear button used to write stray row keys such as
    // `dimension_<guid>budgetAmount` (fixed in OverlayInput.jsx), and vouchers
    // saved meanwhile carry `"<guid>budgetAmount"` in their dimensionItem.
    // Edit mode hydrates those back into the form (reverseDimensionItem), so
    // without this check every re-save would send them again.
    if (!DIMENSION_ID_PATTERN.test(dimensionId)) return;

    dimensionItem[dimensionId] = {
      id: value,
      name: item[`${key}_name`] || ''
    };
  });

  if (!fillDimensionIds?.length || !Object.keys(dimensionItem).length) {
    return dimensionItem;
  }

  const filled = Object.fromEntries(
    fillDimensionIds.map((dimensionId) => [
      dimensionId,
      dimensionItem[dimensionId] ?? { id: null, name: null }
    ])
  );
  // A saved selection whose dimension is no longer in company setup is kept,
  // after the chain, rather than silently dropped.
  return { ...filled, ...dimensionItem };
};

export const reverseDimensionItem = (dimensionItem, prefix = '') => {
  if (!dimensionItem) return {};

  let parsed = dimensionItem;
  if (typeof dimensionItem === 'string') {
    try {
      parsed = JSON.parse(dimensionItem);
    } catch {
      return {};
    }
  }

  const result = {};

  Object.keys(parsed ?? {}).forEach((dimensionId) => {
    const entry = parsed[dimensionId] ?? {};
    result[`${prefix}dimension_${dimensionId}`] = entry?.id ?? null;
    result[`${prefix}dimension_${dimensionId}_name`] = entry?.name ?? '';
  });

  return result;
};

export const dimensionResolver = (item, prefix = '') => {
  const dimensionItem = {};

  Object.keys(item).forEach((key) => {
    const dimensionPrefix = `${prefix}dimension_`;

    // skip non-dimensions and _name fields
    if (!key.startsWith(dimensionPrefix)) {
      return;
    }

    const value = item[key];

    if (!value) return;

    const dimensionId = key.replace(dimensionPrefix, '');

    dimensionItem[dimensionId] = { id: value };
  });

  return [dimensionItem];
};

// One fileKey + isIgnore per NEW (non-existing) attachment on a row - never
// one shared entry for the whole row - so each file can be individually
// marked tax-excluded. Existing (already-uploaded) attachments have no file
// to send here; their isIgnore lives on the attachment record itself and
// isn't part of this upload payload.
export const buildAttachmentFileKey = (voucherIndex, rowIndex, fileIndex) =>
  `voucher-${voucherIndex + 1}-row-${rowIndex + 1}-file-${fileIndex + 1}`;

// Shared by both submission paths (mapTransactionsForApi below, and single-
// voucher's useVoucherSubmit.js) - exported so neither has to re-implement
// this same per-file fileKey/isIgnore logic (and risk it diverging). `size`
// is the raw byte count straight off the in-memory File object - the
// backend's existing-attachment records carry the same `size` key (bytes),
// so the two shapes line up.
export const buildAttachmentsPayload = (voucherIndex, rowIndex, attachment) =>
  (attachment ?? [])
    .filter((att) => !att?.isExisting)
    .map((att, fileIndex) => ({
      fileKey: buildAttachmentFileKey(voucherIndex, rowIndex, fileIndex),
      isIgnore: !!att?.isIgnore,
      size: att?.file?.size ?? 0
    }));

// `fillDimensionIds`: see buildDimensionItem - flat mode only.
export const mapTransactionsForApi = (
  formData = [],
  voucherIndex = 0,
  fillDimensionIds = null
) => {
  const safeNum = (val) =>
    val !== undefined && val !== null && val !== '' ? Number(val) : null;

  const safeStr = (val) =>
    val !== undefined && val !== null ? String(val) : '';

  const mapped = [];

  formData.forEach((item = {}, index) => {
    const {
      chartofAccountId,
      reconGlId,
      supplierId,
      customerId,
      bankAccountId,
      employeeId,
      feederId,
      accountParticular,
      reference,

      drAmount,
      crAmount,

      offset_chartofAccountId,
      offset_reconGlId,
      offset_supplierId,
      offset_customerId,
      offset_bankAccountId,
      offset_employeeId,
      offset_feederId,
      offset_accountParticular,

      isIgnore = false
    } = item;

    // Attachments live on the row (item.attachment), not per Dr/Cr leg, but a
    // single "both filled" row (only possible for row 1 in single-voucher
    // mode) produces two mapped legs here - the Dr leg always claims every
    // new attachment in that ambiguous case, the Cr leg gets an empty array.
    // Each NEW (non-existing) attachment gets its own fileKey + isIgnore -
    // not one shared fileKey/isIgnore per row - so a user can mark
    // individual files as tax-excluded independently of each other and of
    // the row's own isIgnore. collectRowFiles (MultiVoucher365.jsx) builds
    // the exact same fileKeys (same filter, same order) so the multipart
    // FormData lines up with this JSON payload.
    const rowAttachments = buildAttachmentsPayload(
      voucherIndex,
      index,
      item?.attachment
    );
    const hasDrAmount = !!safeNum(drAmount);

    // Recon XOR Chart of Account: a recon row sends its party id and no COA,
    // a plain row sends the COA.
    //
    // Party ids (supplierId/customerId/bankAccountId/employeeId), however, are
    // NOT gated behind `hasRecon` - a plain/non-recon account can still carry
    // an S/C/E party borrowed from another row's recon dropdown via scePool
    // (Voucher365.jsx's reconTypeHandler), and that party must still reach
    // the payload. reconTypeHandler already guarantees at most one of these
    // four is ever non-null at a time (it nulls the other three on every
    // pick), so passing them through as-is can't leak a stale value from a
    // previous selection.
    //
    // Named rather than positional: every argument here is a nullable id of
    // the same shape, so a positional call site gives nothing away if two are
    // transposed. Adding Employee as a sixth made that a real risk.
    const getAccountFields = ({
      reconId,
      coaId,
      supId,
      custId,
      bankId,
      empId,
      feedId
    }) => {
      const hasRecon = !!reconId;

      return {
        reconGlId: hasRecon ? reconId : null,
        chartofAccountId: hasRecon ? null : coaId,
        supplierId: supId ?? null,
        customerId: custId ?? null,
        bankAccountId: bankId ?? null,
        employeeId: empId ?? null,
        feederId: feedId ?? null
      };
    };

    // ---- Case 1: Dr amount exists ----
    if (safeNum(drAmount)) {
      const accountFields = getAccountFields({
        reconId: reconGlId,
        coaId: chartofAccountId,
        supId: supplierId,
        custId: customerId,
        bankId: bankAccountId,
        empId: employeeId,
        feedId: feederId
      });

      mapped.push({
        serialNo: mapped.length + 1,
        ...accountFields,
        // cpc: null,
        // conversionRate: 1,

        drCrAmount: safeNum(drAmount), // positive
        accountParticular: safeStr(accountParticular),
        reference: safeStr(reference),

        dimensionItem: buildDimensionItem(item, '', fillDimensionIds),
        isIgnore,
        attachments: rowAttachments
      });
    }

    // ---- Case 2: Cr amount exists ----
    if (safeNum(crAmount)) {
      const accountFields = getAccountFields({
        reconId: offset_reconGlId,
        coaId: offset_chartofAccountId,
        supId: offset_supplierId,
        custId: offset_customerId,
        bankId: offset_bankAccountId,
        empId: offset_employeeId,
        feedId: offset_feederId
      });

      mapped.push({
        serialNo: mapped.length + 1,
        ...accountFields,
        // cpc: null,
        // conversionRate: 1,

        drCrAmount: -Math.abs(safeNum(crAmount)), // negative
        accountParticular: safeStr(offset_accountParticular ?? ''),
        reference: safeStr(reference),

        dimensionItem: buildDimensionItem(item, 'offset_', fillDimensionIds),
        isIgnore,
        // Dr leg already claimed every attachment when both sides are filled.
        attachments: hasDrAmount ? [] : rowAttachments
      });
    }
  });

  return mapped;
};

//------------------- SINGLE VOUCHER SETUP -------------------

export const journalDetailSingleRow = {
  // UI-only: 'dr' | 'cr' | null. Set when `+` pre-fills the balancing amount on
  // a new row, marking it as a *suggestion* the user hasn't committed to - which
  // is what keeps the opposite side editable instead of the Dr-XOR-Cr rule
  // locking it immediately. Cleared as soon as either amount is typed into.
  // Never reaches the backend: useVoucherSubmit.js whitelists row fields.
  suggestedSide: null,

  reconGlId: null,
  cpc: '',
  drAmount: '',
  crAmount: '',
  accParticular: '',
  reference: '',
  attachment: [],
  // ids of existing (server-side) attachments removed while editing -
  // deletion is deferred and only sent to the backend on the next submit,
  // not via an immediate delete call.
  deletedAttachmentIds: [],
  scbId: null,

  currentBalance: '',
  remainingCrAmount: 0,
  remainingDrAmount: 0,

  serialNo: 0,
  accountNo: '',
  accName: '',
  chartofAccountId: '',

  customerNumber: '',
  customerName: '',
  customerId: null,
  isReconGL: false,
  reconGlFor: '',

  supplierCode: '',
  supplierName: '',
  supplierId: null,

  bankAccountCode: '',
  bankAccountName: '',
  bankAccountId: null,

  employeeCode: '',
  employeeName: '',
  employeeId: null,

  feederCode: '',
  feederName: '',
  feederId: null,

  // Excluded from tax by default - same rule as singleTransaction above.
  isIgnore: true
};

export const initialValues = {
  currencyInformationId: 1,
  transactionDetailsGlobals: [
    { ...journalDetailSingleRow, serialNo: 1 },
    { ...journalDetailSingleRow, serialNo: 2 }
  ],

  checkDetailsForm: null,
  amountInWords: null,
  documentNumber: null,
  remainingCrAmount: null,
  remainingDrAmount: null,
  files: [],
  // Existing attachment ids orphaned by deleting an entire row (as opposed to
  // deleting one attachment within a row, which uses each row's own
  // deletedAttachmentIds) - captured before the row itself is spliced out of
  // transactionDetailsGlobals, since the row (and its deletedAttachmentIds)
  // is gone by submit time otherwise. Merged into the payload's
  // deletedAttachmentIds alongside every row's own list - see
  // useVoucherSubmit.js.
  deletedRowAttachmentIds: [],

  genParticular: null,
  paymentMode: null,
  referenceCode: null,

  totalCrAmount: 0, // keep numeric (represents computed totals)
  totalDrAmount: 0, // same here

  requisitionId: null,
  templateId: null,
  voucherCategoryId: null,

  // Same shape as each batch voucher's own defaults above - see the note
  // there. Both forms share useVoucherRateFields.js, so they must agree.
  rateType: DEFAULT_RATE_TYPE_ID,
  isRateModified: false,
  rates: {},

  transDate: '',
  currencyCode: branch?.currencyCode,
  isIgnore: false
};

/**
 * Single-voucher create-mode defaults with the Voucher Date pre-selected to
 * today - the same treatment buildNewVoucher() gives each batch voucher (and,
 * like it, deliberately leaving the cheque dates unset). Kept as a
 * layer over `initialValues` rather than a second copy of it, so the field
 * shape has exactly one definition.
 *
 * `initialValues` itself is left with empty dates: it's still spread as a base
 * elsewhere (useVoucherSubmit.js) and imported by the dead-but-kept
 * Journals.old.jsx.
 *
 * NOTE for callers: the returned object holds fresh Date instances, so a new
 * one is NOT deep-equal to the last. Never call this inline in a render path
 * that RHF compares (e.g. useForm's `values` option) - memoize it once per
 * mount, or RHF sees a changed value every render and resets in a loop.
 */
export const buildInitialValues = () => ({
  ...initialValues,
  transDate: getToday()
});
