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
  drAmount: 0,
  crAmount: 0,
  budgetAmount: 0,
  accParticular: ''
};

export const defaultMultiVoucher = [
  {
    batchCode: '',
    batchDate: '',
    typeId: null,
    transactionDetailsGlobals: [{ ...journalDetailSingleRow }]
  }
];

