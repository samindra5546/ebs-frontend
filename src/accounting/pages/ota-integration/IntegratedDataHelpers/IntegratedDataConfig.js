export const ServicesColumn = [
  { name: 'Service ID', accessor: 'id' },
  { name: 'Service Name', accessor: 'name' }
];

export const OperationsColumn = [
  { name: 'Operation ID', accessor: 'id' },
  { name: 'Operation Name', accessor: 'operationName' },
  { name: 'Service ID', accessor: 'serviceId' }
];

export const VoucherTypesColumn = [
  { name: 'Voucher ID', accessor: 'id' },
  { name: 'Voucher Name', accessor: 'voucherName' },
  { name: 'Code', accessor: 'code' },
  { name: 'Operation ID', accessor: 'operationId' }
];

export const VoucherTypeAndParticularMapsColumns = [
  { name: 'Map ID', accessor: 'id' },
  { name: 'Voucher Type ID', accessor: 'voucherTypeId' },
  { name: 'Voucher Particular ID', accessor: 'voucherParticularId' },
  { name: 'Transaction Type', accessor: 'transactionType' },
  
  {
    name: 'Voucher Particular Name',
    accessor: 'name',
    objectKey: 'voucherParticular'
  },
  { name: 'Voucher Code', accessor: 'code', objectKey: 'voucherParticular' },
  {
    name: 'Particular Type',
    accessor: 'particularType',
    objectKey: 'voucherParticular'
  }
];

export const ChartOfAccountAndParticularMapsColumns = [
  { name: 'COA-Particular Map ID', accessor: 'id' },
  { name: 'Is Default', accessor: 'isDefault' },
  { name: 'Voucher Particular ID', accessor: 'voucherParticularId' },

  { name: 'COA ID', accessor: 'id', objectKey: 'chartofAccount' },
  { name: 'COA Acc No', accessor: 'accountNo', objectKey: 'chartofAccount' },
  { name: 'COA Name', accessor: 'accName', objectKey: 'chartofAccount' },
  {
    name: 'Allow Manual Trans',
    accessor: 'allowManualTransaction',
    objectKey: 'chartofAccount'
  },
  {
    name: 'Allow Auto Trans',
    accessor: 'allowAutoTransaction',
    objectKey: 'chartofAccount'
  },
  { name: 'Parent COA ID', accessor: 'id', objectKey: 'chartOfParentAccount' },
  {
    name: 'Parent COA Acc No',
    accessor: 'accountNo',
    objectKey: 'chartOfParentAccount'
  },
  {
    name: 'Parent COA Name',
    accessor: 'accName',
    objectKey: 'chartOfParentAccount'
  },
  {
    name: 'Acc Type',
    accessor: 'accTypeName',
    objectKey: 'chartOfParentAccount'
  },
  {
    name: 'Currency Code',
    accessor: 'currencyCode',
    objectKey: 'chartOfParentAccount'
  }
];

