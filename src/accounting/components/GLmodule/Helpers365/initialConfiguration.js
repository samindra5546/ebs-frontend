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
  budgetAmount: '0.00', // disabled

  // profitCenterId: null,
  // financialCenterId: null,
  // businessCenterId: null,

  departmentSetupId: null,
  airportId: null,
  posId: null,
  isIgnore: false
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

    moduleWiseTransactionDetails: [{ ...singleTransaction }],
    attachment: [],
    isIgnore: false
  }
];

//multiple voucher forms
export const multiFormInitialValue = {
  batchDate: new Date(),
  batchReference: '',
  moduleWiseTransactions: [...newVoucher]
};

export const mapTransactionsForApi = (formData = []) => {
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

    const getAccountFields = (reconId, coaId, supId, custId, bankId) => {
      const hasRecon = safeNum(reconId) > 0;

      return {
        reconGlId: hasRecon ? safeNum(reconId) : null,
        chartofAccountId: hasRecon ? null : safeNum(coaId),
        supplierId: hasRecon ? safeNum(supId) : null,
        customerId: hasRecon ? safeNum(custId) : null,
        bankAccountId: hasRecon ? safeNum(bankId) : null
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

        // profitCenterId: safeNum(profitCenterId),
        // financialCenterId: safeNum(financialCenterId),
        // businessCenterId: safeNum(businessCenterId),

        departmentSetupId: safeNum(departmentSetupId),
        airportId: safeNum(airportId),
        posId: safeNum(posId),
        isIgnore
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

        // profitCenterId: safeNum(offset_profitCenterId),
        // financialCenterId: safeNum(offset_financialCenterId),
        // businessCenterId: safeNum(offset_businessCenterId),

        departmentSetupId: safeNum(offset_departmentSetupId),
        airportId: safeNum(offset_airportId),
        posId: safeNum(offset_posId),
        isIgnore
      });
    }
  });

  return mapped;
};

//------------------- SINGLE VOUCHER SETUP -------------------

export const journalDetailSingleRow = {
  reconGlId: '',
  cpc: '',
  drAmount: '',
  crAmount: '',
  accParticular: '',
  scbId: '',

  currentBalance: '',
  remainingCrAmount: 0,
  remainingDrAmount: 0,

  serialNo: 0,
  accountNo: '',
  accName: '',
  chartofAccountId: '',

  customerNumber: '',
  customerName: '',
  customerId: '',
  isReconGL: false,
  reconGlFor: '',

  supplierCode: '',
  supplierName: '',
  supplierId: '',

  bankAccountCode: '',
  bankAccountName: '',
  bankAccountId: '',

  // businessCenterId: null,
  // financialCenterId: null,
  // profitCenterId: null,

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


