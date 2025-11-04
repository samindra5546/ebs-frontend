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
    moduleWiseTransactionDetails: [{ ...singleTransaction }]
  }
];

//multiple voucher forms
export const multiFormInitialValue = {
  batchCode: '',
  batchDate: new Date(),
  moduleWiseTransactions: [...newVoucher]
};

export const presentValues = {
  batchNumber: 'Test-1',
  batchId: 1,
  moduleWiseTransactions: [
    {
      businessCenterId: null,
      'departmentSetupId ': null,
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
    },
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

