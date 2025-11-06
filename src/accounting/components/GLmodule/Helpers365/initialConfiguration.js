// single transaction set either Dr or Cr or both
export const singleTransaction = {
  chartofAccountId: null, // coa
  customerId: null,
  supplierId: null,
  bankAccountId: null,
  reconGlId: null, // coa -> reconGlId
  drCrAmount: 0,
  accountParticular: '', // remarks/note
  budgetAmount: 0 // disabled
};

export const newVoucher = [
  {
    profitCenterId: null,
    financialCenterId: null,
    businessCenterId: null,
    departmentSetupId: null,
    referenceCode: '',
    purchaseOrderNumber: '',
    paymentMode: '',
    genParticular: '',
    voucherCode: '', //auto-generated
    transDate: '',
    voucherCategoryId: null,
    currencyInformationId: 1,
    requisitionNo: null,
    // periodId: null,
    bookingCode: null,
    paymentGatewayTrackingId: null,
    isAutoPosted: false,
    moduleWiseTransactionDetails: [{ ...singleTransaction }]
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
      drAmount,
      crAmount,
      accountParticular,
      offset_chartofAccountId,
      offset_reconGlId,
      offset_supplierId,
      offset_customerId,
      offset_bankAccountId,
      offset_accountParticular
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
        cpc: null,
        drCrAmount: safeNum(drAmount), // positive
        accountParticular: safeStr(accountParticular),
        conversionRate: 1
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
        cpc: null,
        drCrAmount: -Math.abs(safeNum(crAmount)), // negative
        accountParticular: safeStr(offset_accountParticular ?? ''),
        conversionRate: 1
      });
    }
  });

  return mapped;
};

