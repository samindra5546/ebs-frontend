export const journalDetailSingleRow = {
  serialNo: 0,
  currencyInformationId: null
};

export const defaultMultiVoucher = [
  {
    transactionDetailsGlobals: [{ ...journalDetailSingleRow }]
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

