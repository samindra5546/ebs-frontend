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
    // voucherCode: '', //auto-generated
    // transDate: '',
    // voucherCategoryId: null,
    moduleWiseTransactionDetails: [{ ...singleTransaction }],
    // profitCenterId: null,
    // financialCenterId: null,
    // businessCenterId: null,
    // departmentSetupId: null,
    // referenceCode: '',
    // purchaseOrderNumber: '',
    // paymentMode: '',
    // genParticular: ''
  }
];

export const presentValues = {
  businessCenterId: null,
  departmentSetupId: null,
  financialCenterId: null,
  profitCenterId: null,
  transDate: '',
  genParticular: '',
  purchaseOrderNumber: '',
  voucherCategoryId: null,
  currencyInformationId: null,
  requisitionNo: '',
  periodId: null,
  voucherCode: '',
  bookingCode: '',
  referenceCode: '',
  paymentGatewayTrackingId: '',
  paymentMode: '',
  isAutoPosted: false,
  moduleWiseTransactionDetails: [
    {
      serialNo: null,
      chartofAccountId: null,
      customerId: null,
      supplierId: null,
      bankAccountId: null,
      reconGlId: null,
      cpc: '',
      drCrAmount: 0,
      accountParticular: '',
      conversionRate: null
    }
  ],
  bankCheque: {
    bankId: null,
    bankBranchId: null,
    bankAccountNo: '',
    transactionNo: '',
    chequeNo: '',
    passDate: '',
    expireDate: '',
    party: '',
    chequeType: null,
    chequeAmount: 0
  }
};

