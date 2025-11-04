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
    periodId: null,
    bookingCode: null,
    paymentGatewayTrackingId: null,
    isAutoPosted: false,
    moduleWiseTransactionDetails: [{ ...singleTransaction }]
  }
];

//multiple voucher forms
export const multiFormInitialValue = {
  batchCode: '',
  batchDate: new Date(),
  moduleWiseTransactions: [...newVoucher]
};

export const mapTransactionsForApi = (formData = []) => {
  const safeNum = (val) =>
    val !== undefined && val !== null ? Number(val) : null;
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

    // ---- Case 1: Dr amount exists ----
    if (safeNum(drAmount)) {
      mapped.push({
        serialNo: mapped.length + 1,
        chartofAccountId: safeNum(chartofAccountId),
        reconGlId: safeNum(reconGlId),
        supplierId: safeNum(supplierId),
        customerId: safeNum(customerId),
        bankAccountId: safeNum(bankAccountId),
        cpc: null,
        drCrAmount: safeNum(drAmount), // positive
        accountParticular: safeStr(accountParticular),
        conversionRate: 1
      });
    }

    // ---- Case 2: Cr amount exists ----
    if (safeNum(crAmount)) {
      mapped.push({
        serialNo: mapped.length + 1,
        chartofAccountId: safeNum(offset_chartofAccountId),
        reconGlId: safeNum(offset_reconGlId),
        supplierId: safeNum(offset_supplierId),
        customerId: safeNum(offset_customerId),
        bankAccountId: safeNum(offset_bankAccountId),
        cpc: null,
        drCrAmount: -Math.abs(safeNum(crAmount)), // negative
        accountParticular: safeStr(offset_accountParticular ?? ''),
        conversionRate: 1
      });
    }
  });

  return mapped;
};

export const presentValues = {
  batchNumber: 'Test-1',
  batchId: 1,
  moduleWiseTransactions: [
    {
      businessCenterId: null,
      departmentSetupId: null,
      financialCenterId: null,
      profitCenterId: null,
      transDate: '2025-10-30T00:00:00Z',
      genParticular: 'Test1',
      purchaseOrderNumber: null,
      voucherCategoryId: 26,
      currencyInformationId: 1,
      requisitionNo: null,
      periodId: 17,
      voucherCode: null,
      bookingCode: null,
      referenceCode: null,
      paymentGatewayTrackingId: null,
      paymentMode: null,
      isAutoPosted: true,
      moduleWiseTransactionDetails: [
        {
          serialNo: 1,
          chartofAccountId: 737,
          customerId: null,
          supplierId: null,
          bankAccountId: null,
          reconGlId: 754,
          cpc: null,
          drCrAmount: 10,
          accountParticular: '',
          conversionRate: 0
        },
        {
          serialNo: 2,
          chartofAccountId: 739,
          customerId: null,
          supplierId: null,
          bankAccountId: null,
          reconGlId: null,
          cpc: null,
          drCrAmount: -10,
          accountParticular: '',
          conversionRate: 0
        }
      ]
    }
  ]
};

