/**
 * Placeholder response for `API.GetTransactionsByEventId`, used until that
 * endpoint is actually exposed by the backend. `InboxLogTransactionDetails`
 * falls back to this only when the real request comes back empty/errored -
 * once the endpoint is live, its response is used automatically.
 */
export const STATIC_INBOX_LOG_TRANSACTION = [
  {
    id: '409a41e6-ea65-4e16-9b88-0ae724c3db34',
    transactionNo: '1035-08-26-JE-100',
    transDate: '2026-08-24T00:00:00',
    branchId: 'bb67d2f8-bb27-411a-9075-41f1d755ee7d',
    branchCode: '100',
    voucherCategoryId: '227af1ab-54cc-4e44-a757-10d14b504ac7',
    referenceCode: 'recon-bs-01-779241241743h',
    status: 7,
    isAutoPosted: true,
    isReversed: false,
    genParticular:
      'Sale of Air Ticket (OTA-002) BookingCode: FT-0A92PE-0001 ReferenceCode: recon-bs-01-779241241743h',
    transactionDetails: [
      {
        id: '603a7306-a212-4bed-befc-8b544233522b',
        transactionId: '409a41e6-ea65-4e16-9b88-0ae724c3db34',
        serialNo: 1,
        chartofAccountId: 'de19e528-d72b-4816-b7e1-7c9fb6b971c4',
        accountNo: '100211010000034',
        accName: 'Advance from Customer',
        drCrAmount: '111305.00000',
        scbId: 'f396ef94-e363-48a6-bffe-e38ac12b3f7f',
        scbName: 'test2',
        scbCode: 'RECON',
        reconGLType: 2,
        status: 7,
        isReversed: false
      },
      {
        id: 'a2927735-e572-4a54-95f0-388d4c227128',
        transactionId: '409a41e6-ea65-4e16-9b88-0ae724c3db34',
        serialNo: 2,
        chartofAccountId: '458d5a9a-1bf4-497e-b2c4-1bac56394afa',
        accountNo: '100410010000016',
        accName: 'Sale of Air Ticket-Base Fare',
        drCrAmount: '-89131.00000',
        scbId: null,
        scbName: null,
        scbCode: null,
        reconGLType: 4,
        status: 7,
        isReversed: false
      },
      {
        id: '64e4f10d-69f9-424b-a9c1-8eaa2e3173b1',
        transactionId: '409a41e6-ea65-4e16-9b88-0ae724c3db34',
        serialNo: 3,
        chartofAccountId: '3c2327a1-2383-4403-8ac1-408a00932384',
        accountNo: '100410010000024',
        accName: 'Sale of Ticket-Tax ',
        drCrAmount: '-17717.00000',
        scbId: null,
        scbName: null,
        scbCode: null,
        reconGLType: 4,
        status: 7,
        isReversed: false
      },
      {
        id: 'eef28a89-eddd-40ad-b553-fe1c0e742ed6',
        transactionId: '409a41e6-ea65-4e16-9b88-0ae724c3db34',
        serialNo: 4,
        chartofAccountId: 'fa873720-9ad1-4fdb-a4dd-5c53d608e400',
        accountNo: '100410020000014',
        accName: 'Mark Up',
        drCrAmount: '-4457.00000',
        scbId: null,
        scbName: null,
        scbCode: null,
        reconGLType: 4,
        status: 7,
        isReversed: false
      }
    ]
  }
];
