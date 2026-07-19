import { getActiveBranch } from '../../../../utilities/localStorage';

const branch = getActiveBranch();

//------------------- BATCH VOUCHER SETUP -------------------

// single transaction set either Dr or Cr or both
export const singleTransaction = {
  chartofAccountId: null, // coa
  customerId: null,
  supplierId: null,
  bankAccountId: null,
  reconGlId: null, // coa -> reconGlId
  drCrAmount: 0,
  drAmount: null,
  crAmount: null,
  accountParticular: '', // remarks/note
  reference: '', // row-level reference note
  budgetAmount: '0.00', // disabled

  departmentSetupId: null,
  airportId: null,
  posId: null,
  isIgnore: false,
  attachment: []
};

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

    usdToBDTRate: null,
    usdToTargetRate: null,
    rateType: null,
    isRateModified: false,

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

export const buildDimensionNamesOrdered = (metaData, dimensionFields = []) => {
  if (!metaData) return [];

  let parsed = metaData;
  if (typeof metaData === 'string') {
    try {
      parsed = JSON.parse(metaData);
    } catch {
      return [];
    }
  }

  return dimensionFields
    .map((dim) => parsed?.[dim?.id]?.name)
    .filter(Boolean);
};

export const buildMetaData = (item, prefix = '') => {
  const metaData = {};

  Object.keys(item).forEach((key) => {
    const dimensionPrefix = `${prefix}dimension_`;

    // skip non-dimensions and _name fields
    if (!key.startsWith(dimensionPrefix) || key.endsWith('_name')) {
      return;
    }

    const value = item[key];

    if (!value) return;

    const dimensionId = key.replace(dimensionPrefix, '');

    metaData[dimensionId] = {
      id: value,
      name: item[`${key}_name`] || ''
    };
  });

  return metaData;
};

export const reverseMetaData = (metaData, prefix = '') => {
  if (!metaData) return {};

  let parsed = metaData;
  if (typeof metaData === 'string') {
    try {
      parsed = JSON.parse(metaData);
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
  const metaData = {};

  Object.keys(item).forEach((key) => {
    const dimensionPrefix = `${prefix}dimension_`;

    // skip non-dimensions and _name fields
    if (!key.startsWith(dimensionPrefix)) {
      return;
    }

    const value = item[key];

    if (!value) return;

    const dimensionId = key.replace(dimensionPrefix, '');

    metaData[dimensionId] = { id: value };
  });

  return [metaData];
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

export const mapTransactionsForApi = (formData = [], voucherIndex = 0) => {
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
      accountParticular,
      reference,

      // profitCenterId,
      // financialCenterId,
      // businessCenterId,

      departmentSetupId,
      airportId,
      posId,

      drAmount,
      crAmount,

      offset_chartofAccountId,
      offset_reconGlId,
      offset_supplierId,
      offset_customerId,
      offset_bankAccountId,
      offset_accountParticular,

      // offset_profitCenterId,
      // offset_financialCenterId,
      // offset_businessCenterId,

      offset_departmentSetupId,
      offset_airportId,
      offset_posId,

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

    const getAccountFields = (reconId, coaId, supId, custId, bankId) => {
      const hasRecon = !!reconId;

      return {
        reconGlId: hasRecon ? reconId : null,
        chartofAccountId: hasRecon ? null : coaId,
        supplierId: hasRecon ? supId : null,
        customerId: hasRecon ? custId : null,
        bankAccountId: hasRecon ? bankId : null
      };
    };

    // ---- Case 1: Dr amount exists ----
    if (safeNum(drAmount)) {
      const accountFields = getAccountFields(
        reconGlId,
        chartofAccountId,
        supplierId,
        customerId,
        bankAccountId
      );

      mapped.push({
        serialNo: mapped.length + 1,
        ...accountFields,
        // cpc: null,
        // conversionRate: 1,

        drCrAmount: safeNum(drAmount), // positive
        accountParticular: safeStr(accountParticular),
        reference: safeStr(reference),

        departmentSetupId: departmentSetupId || null,
        airportId: airportId || null,
        posId: posId || null,

        metaData: buildMetaData(item),
        isIgnore,
        attachments: rowAttachments
      });
    }

    // ---- Case 2: Cr amount exists ----
    if (safeNum(crAmount)) {
      const accountFields = getAccountFields(
        offset_reconGlId,
        offset_chartofAccountId,
        offset_supplierId,
        offset_customerId,
        offset_bankAccountId
      );

      mapped.push({
        serialNo: mapped.length + 1,
        ...accountFields,
        // cpc: null,
        // conversionRate: 1,

        drCrAmount: -Math.abs(safeNum(crAmount)), // negative
        accountParticular: safeStr(offset_accountParticular ?? ''),
        reference: safeStr(reference),

        departmentSetupId: offset_departmentSetupId || null,
        airportId: offset_airportId || null,
        posId: offset_posId || null,

        metaData: buildMetaData(item, 'offset_'),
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

  departmentSetupId: null,
  airportId: null,
  posId: null,
  isIgnore: false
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

  genParticular: null,
  paymentMode: null,
  referenceCode: null,

  totalCrAmount: 0, // keep numeric (represents computed totals)
  totalDrAmount: 0, // same here

  requisitionId: null,
  templateId: null,
  voucherCategoryId: null,

  usdToBDTRate: null,
  usdToTargetRate: null,
  rateType: null,
  isRateModified: false,

  transDate: '',
  currencyCode: branch?.currencyCode,
  isIgnore: false
};

