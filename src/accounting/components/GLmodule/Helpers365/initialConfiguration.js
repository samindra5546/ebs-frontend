export const journalDetailSingleRow = {
  date: '',
  accNumber: '',
  accName: '',
  voucherTypeId: null,
  scbId: null,
  branchId: null,
  departmentId: null,
  cityId: null,
  zoneId: null,
  drAmount: null,
  crAmount: null,
  budgetAmount: 0,
  accParticular: ''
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

