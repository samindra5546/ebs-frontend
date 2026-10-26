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
  Employee: 6,
  Feeder: 7
};

export const reconGlTypes = {
  Vendor: 1,
  Customer: 2,
  Bank: 3,
  GL: 4,
  Gateway: 5,
  Employee: 6,
  Feeder: 7
};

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
  [5, 'Gateway'],
  // Employee was absent, so every `.get(6)` returned undefined - which showed
  // up as a blank/"undefined" type label on GL Indicator and Posting Key.
  [6, 'Employee'],
  [7, 'Feeder']
]);

export const ChartOfAccounts = {
  Asset: 1,
  Liability: 2,
  Equity: 3,
  Income: 4,
  Expense: 5
};

export const ACCOUNT_SUB_TYPES = {
  Cash: 1,
  Bank: 2,
  MobileBanking: 3,
  Card: 4,
  Wallet: 5,
  CurrentAsset: 6,
  NonCurrentAsset: 7,
  CurrentLiability: 8,
  NonCurrentLiability: 9
};

export const BranchTypes = {
  OperationalBranch: 1,
  ConsolidateBranch: 2,
  VirtualBranch: 3,
  HeadOffice: 4
};

export const CONSOLIDATE_BRANCH_TYPE_NAME = 'ConsolidateBranch';

export const isConsolidatedBranch = (branch) =>
  branch?.branchTypeId === BranchTypes.ConsolidateBranch ||
  branch?.branchTypeName === CONSOLIDATE_BRANCH_TYPE_NAME;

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
  [postingKeyTypes?.Vendor, { accNo: 'supplierCode', accName: 'supplierName' }],
  [
    postingKeyTypes?.Employee,
    { accNo: 'employeeCode', accName: 'employeeName' }
  ],
  [postingKeyTypes?.Feeder, { accNo: 'feederCode', accName: 'feederName' }],
  [
    postingKeyTypes?.Gateway,
    { accNo: 'bankAccountNo', accName: 'bankAccountName' }
  ]
]);

export const formatNameWithCode = (name, code) => {
  if (!name && !code) return '';
  if (!code) return `${name}`;
  if (!name) return `(${code})`;
  return `${name} (${code})`;
};

export const getSCEIndicator = (transaction = {}) => {
  if (transaction?.partyName) return `${transaction?.partyName ?? ''} `;

  const postingKeyType = transaction?.postingKeyType;
  if (postingKeyType === postingKeyTypes?.GL) return '';

  const partyFields = accountNameNumberMapOnView?.get(postingKeyType);
  if (!partyFields) return '';

  return formatNameWithCode(
    transaction?.[partyFields.accName],
    transaction?.[partyFields.accNo]
  );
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
