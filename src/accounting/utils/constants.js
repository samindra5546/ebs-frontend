export const ActionTypeNames = {
  Created: 1,
  Modified: 2,
  Deleted: 3,
  Pending: 4,
  Approved: 5,
  Rejected: 6,
  Posted: 7
};

export const postingKeyTypes = {
  Vendor: 1,
  Customer: 2,
  Bank: 3,
  GL: 4,
  Gateway: 5,
  Employee: 6
};

export const reconGlTypes = {
  Vendor: 1,
  Customer: 2,
  Bank: 3,
  GL: 4,
  Gateway: 5,
  Employee: 6
};

// GL Settings — mirrors backend enums AccountComboFormat / CoaViewType
export const AccountComboFormat = {
  Code: 1,
  Name: 2,
  CodeName: 3,
  NameCode: 4
};

export const CoaViewType = {
  Tree: 1,
  List: 2
};

export const accountComboFormatOptions = [
  { id: AccountComboFormat.Code, name: 'Code' },
  { id: AccountComboFormat.Name, name: 'Name' },
  { id: AccountComboFormat.CodeName, name: 'Code - Name' },
  { id: AccountComboFormat.NameCode, name: 'Name - Code' }
];

export const coaViewOptions = [
  { id: CoaViewType.Tree, name: 'Tree' },
  { id: CoaViewType.List, name: 'List' }
];

export const ParticularType = {
  Common: 1,
  Supplier: 2,
  NonSupplier: 3
};

export const ReportType = {
  Balance: 1,
  Income: 2,
  CashFlow: 3
};

export const postingKeyTypesMap = new Map([
  [1, 'Vendor'],
  [2, 'Customer'],
  [3, 'Bank'],
  [4, 'GL'],
  [5, 'Gateway']
]);

export const ChartOfAccounts = {
  Asset: 1,
  Liability: 2,
  Equity: 3,
  Income: 4,
  Expense: 5
};

export const BranchTypes = {
  OperationalBranch: 1,
  ConsolidateBranch: 2,
  VirtualBranch: 3,
  HeadOffice: 4
};

export const accountNameNumberMapOnView = new Map([
  [
    postingKeyTypes?.Bank,
    { accNo: 'bankAccountNo', accName: 'bankAccountName' }
  ],
  [
    postingKeyTypes?.Customer,
    { accNo: 'customerCode', accName: 'customerName' }
  ],
  [
    postingKeyTypes?.GL,
    { accNo: 'chartOfAccountNo', accName: 'chartofAccountName' }
  ],
  [postingKeyTypes?.Vendor, { accNo: 'supplierCode', accName: 'supplierName' }]
]);

export const formatNameWithCode = (name, code) => {
  if (!name && !code) return '';
  if (!code) return `${name}`;
  if (!name) return `(${code})`;
  return `${name} (${code})`;
};

export const getSCEIndicator = (transaction = {}) => {
  const type = postingKeyTypesMap?.get(transaction?.postingKeyType);

  if (type === 'Bank' || type === 'Gateway')
    return `${transaction?.bankAccountName ?? ''} (${transaction?.bankAccountNo ?? ''})`;
  if (type === 'Customer')
    return `${transaction?.customerName ?? ''} (${transaction?.customerCode ?? ''})`;
  if (type === 'Vendor')
    return `${transaction?.supplierName ?? ''} (${transaction?.supplierCode ?? ''})`;

  return '';
};

export const booleanOptions = (isStatus = false) => [
  {
    name: isStatus ? 'Active' : 'Yes',
    code: true
  },
  {
    name: isStatus ? 'Inactive' : 'No',
    code: false
  }
];

export const supplierTransactionTypeOptions = [
  {
    name: 'Advance To Supplier (Only SPGL)',
    id: 'yes'
  },
  {
    name: 'Accounts Payable (Regular)',
    id: 'no'
  }
];

export const customerTransactionTypeOptions = [
  {
    name: 'Advance From Customer (Only SPGL)',
    id: 'yes'
  },
  {
    name: 'Accounts Receivable (Regular)',
    id: 'no'
  }
];
