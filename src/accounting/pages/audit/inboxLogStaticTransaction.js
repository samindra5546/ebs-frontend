/**
 * Placeholder response for `API.GetTransactionsByEventId`, used until that
 * endpoint is actually exposed by the backend. `InboxLogTransactionDetails`
 * falls back to this only when the real request comes back empty/errored -
 * once the endpoint is live, its response is used automatically.
 */
export const STATIC_INBOX_LOG_TRANSACTION = {
  id: 'c3cdb7c9-03a8-4cb2-a3fc-0467f31b3781',
  createdBy: '6384167b-770e-43c1-ba73-b229c127e623',
  entryBy: 'mir mahfuz',
  entryDate: '2026-09-24T16:15:45.660085',
  postingBy: '',
  postedDate: null,
  postingStatus: false,
  documentNumber: 'JE-26-27-100-1855',
  transDate: '2026-09-24T00:00:00',
  genParticular:
    'Fixed asset acquisition: Test asset by mir (ADD-000001)',
  voucherCategoryId: '227af1ab-54cc-4e44-a757-10d14b504ac7',
  voucherCategoryName: 'Journal Entry',
  transactionMasterId: null,
  currencyInformationId: '0d08de66-3d7e-4333-ab89-cc6d9635829c',
  currencyInformationCode: 'BDT',
  currencyInformationSymbol: '৳',
  dataSourceName: 'Manual',
  total: '500.00000',
  moduleWiseTransactionDetails: [
    {
      id: '5b461ca3-0bca-4991-8784-6f8cef2f1114',
      serialNo: 1,
      chartofAccountId: 'd1003c6c-e0b1-40d4-91c4-2a1ab40ed86f',
      chartofAccountName: 'Office renovetion- Chattogram Branch',
      chartOfAccountNo: '10012101002',
      bankAccountId: null,
      bankAccountName: '',
      bankAccountNo: '',
      reconGlId: null,
      reconGlFor: null,
      drCrAmount: '500.00000',
      accountParticular: 'Fixed asset acquisition: Test asset by mir (ADD-000001)',
      reference: null,
      conversionRate: '0.00000',
      currencyInformationId: '0d08de66-3d7e-4333-ab89-cc6d9635829c',
      currencyCode: 'BDT',
      branchId: 'bb67d2f8-bb27-411a-9075-41f1d755ee7d',
      branchCode: '100',
      dimensionItem: null,
      isIgnore: false,
      isReversed: false,
      partyName: ''
    }
  ]
};
