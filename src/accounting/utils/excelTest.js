import * as XLSX from 'xlsx';

function flattenTree(data, rows = []) {
  for (const item of data) {
    rows.push({
      accountName: item.accountName,
      parentAccountBalance: parseFloat(item.parentAccountBalance) || 0
    });

    if (item.subTrees && item.subTrees.length > 0) {
      flattenTree(item.subTrees, rows);
    }
  }
  return rows;
}

const treeData = [
  {
    accountId: 0,
    accountNo: '10000',
    accTypeId: 1,
    accountName: 'Assets(10000)',
    parentAccountNo: null,
    parentAccountBalance: '182986155.98',
    preParentAccountBalance: '0.00',
    isParent: 'P',
    transactionDate: '2025-09-09T00:00:00Z',
    lastYearDate: null,
    previousStartDate: '2024-07-01T00:00:00Z',
    subTrees: [
      {
        accountId: 0,
        accountNo: '11000',
        accTypeId: 1,
        accountName: 'Current Assets(11000)',
        parentAccountNo: null,
        parentAccountBalance: '182986155.98',
        preParentAccountBalance: '0.00',
        isParent: 'P',
        transactionDate: '2025-09-09T00:00:00Z',
        lastYearDate: null,
        previousStartDate: '2024-07-01T00:00:00Z',
        subTrees: [
          {
            accountId: 0,
            accountNo: '11100',
            accTypeId: 1,
            accountName: 'Cash & Cash Equiavelents(11100)',
            parentAccountNo: null,
            parentAccountBalance: '137453455.98',
            preParentAccountBalance: '0.00',
            isParent: 'P',
            transactionDate: '2025-09-09T00:00:00Z',
            lastYearDate: null,
            previousStartDate: '2024-07-01T00:00:00Z',
            subTrees: [
              {
                accountId: 0,
                accountNo: '11101',
                accTypeId: 1,
                accountName: 'Cash in Hand(11101)',
                parentAccountNo: null,
                parentAccountBalance: '2923324.35',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 213,
                    accountNo: '11101001',
                    accTypeId: 1,
                    accountName: 'Head Office Cash(11101001)',
                    parentAccountNo: null,
                    parentAccountBalance: '2923324.35',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              },
              {
                accountId: 0,
                accountNo: '11102',
                accTypeId: 1,
                accountName: 'Cash at Bank(11102)',
                parentAccountNo: null,
                parentAccountBalance: '127733919.71',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 215,
                    accountNo: '11102001',
                    accTypeId: 1,
                    accountName: 'City Bank A/C: 1233305341001(11102001)',
                    parentAccountNo: null,
                    parentAccountBalance: '3385722.43',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 233,
                    accountNo: '11102010',
                    accTypeId: 1,
                    accountName: 'IBBL Bank A/C: 20501770100479609(11102010)',
                    parentAccountNo: null,
                    parentAccountBalance: '5137365.25',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 235,
                    accountNo: '11102011',
                    accTypeId: 1,
                    accountName: 'SCB Bank A/C: 01357924601(11102011)',
                    parentAccountNo: null,
                    parentAccountBalance: '-13183892.22',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 237,
                    accountNo: '11102012',
                    accTypeId: 1,
                    accountName: 'UCB Bank A/C: 0901101000002235(11102012)',
                    parentAccountNo: null,
                    parentAccountBalance: '860741.61',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 217,
                    accountNo: '11102002',
                    accTypeId: 1,
                    accountName: 'Brac Bank A/C: 2052735250001(11102002)',
                    parentAccountNo: null,
                    parentAccountBalance: '125047781.78',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 219,
                    accountNo: '11102003',
                    accTypeId: 1,
                    accountName: 'FSIB Bank A/C: 028111800000025(11102003)',
                    parentAccountNo: null,
                    parentAccountBalance: '96328.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 221,
                    accountNo: '11102004',
                    accTypeId: 1,
                    accountName: 'MTB Bank A/C: 1301000137197(11102004)',
                    parentAccountNo: null,
                    parentAccountBalance: '105532.50',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 223,
                    accountNo: '11102005',
                    accTypeId: 1,
                    accountName: 'DBBL Bank A/C: 147-110-18527(11102005)',
                    parentAccountNo: null,
                    parentAccountBalance: '3745713.98',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 225,
                    accountNo: '11102006',
                    accTypeId: 1,
                    accountName:
                      'DBL (Baridhara)A/C: 218-100-0006443(11102006)',
                    parentAccountNo: null,
                    parentAccountBalance: '686230.95',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 227,
                    accountNo: '11102007',
                    accTypeId: 1,
                    accountName: 'EBL Bank A/C: 1041060491993(11102007)',
                    parentAccountNo: null,
                    parentAccountBalance: '1843279.39',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 229,
                    accountNo: '11102008',
                    accTypeId: 1,
                    accountName: 'Bank Asia A/C: 00333008701(11102008)',
                    parentAccountNo: null,
                    parentAccountBalance: '7378.33',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 231,
                    accountNo: '11102009',
                    accTypeId: 1,
                    accountName: 'DBL (Mohakhali) A/C: 2251500000866(11102009)',
                    parentAccountNo: null,
                    parentAccountBalance: '1737.71',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              },
              {
                accountId: 0,
                accountNo: '11103',
                accTypeId: 1,
                accountName: 'Cash at MFS(11103)',
                parentAccountNo: null,
                parentAccountBalance: '913253.15',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 239,
                    accountNo: '11103001',
                    accTypeId: 1,
                    accountName: 'Bkash A/C No.01730785685(11103001)',
                    parentAccountNo: null,
                    parentAccountBalance: '52529.05',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 241,
                    accountNo: '11103002',
                    accTypeId: 1,
                    accountName: 'Nagad A/C No.01730785685(11103002)',
                    parentAccountNo: null,
                    parentAccountBalance: '678549.10',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 671,
                    accountNo: '11103004',
                    accTypeId: 1,
                    accountName: 'Bkash A/C No.01730785686(11103004)',
                    parentAccountNo: null,
                    parentAccountBalance: '-2955.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 673,
                    accountNo: '11103005',
                    accTypeId: 1,
                    accountName: 'Nagad A/C No.01730785686(11103005)',
                    parentAccountNo: null,
                    parentAccountBalance: '185130.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              },
              {
                accountId: 0,
                accountNo: '11104',
                accTypeId: 1,
                accountName: 'Payment Gateway(11104)',
                parentAccountNo: null,
                parentAccountBalance: '5882958.77',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 247,
                    accountNo: '11104002',
                    accTypeId: 1,
                    accountName: 'Bkash Gateway A/C No.01730785702(11104002)',
                    parentAccountNo: null,
                    parentAccountBalance: '4401815.24',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 249,
                    accountNo: '11104003',
                    accTypeId: 1,
                    accountName: 'Nagad Gateway A/C No.01730785702(11104003)',
                    parentAccountNo: null,
                    parentAccountBalance: '1481143.53',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              }
            ]
          },
          {
            accountId: 0,
            accountNo: '11300',
            accTypeId: 1,
            accountName: 'Advances, Deposits and Prepayments(11300)',
            parentAccountNo: null,
            parentAccountBalance: '45532700.00',
            preParentAccountBalance: '0.00',
            isParent: 'P',
            transactionDate: '2025-09-09T00:00:00Z',
            lastYearDate: null,
            previousStartDate: '2024-07-01T00:00:00Z',
            subTrees: [
              {
                accountId: 0,
                accountNo: '11301',
                accTypeId: 1,
                accountName: 'Advance to Suppliers(11301)',
                parentAccountNo: null,
                parentAccountBalance: '45433195.00',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 279,
                    accountNo: '11301001',
                    accTypeId: 1,
                    accountName: 'Advance to Trade Supplier(11301001)',
                    parentAccountNo: null,
                    parentAccountBalance: '45433195.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              },
              {
                accountId: 0,
                accountNo: '11303',
                accTypeId: 1,
                accountName: 'Advance Income Tax (AIT)(11303)',
                parentAccountNo: null,
                parentAccountBalance: '101505.00',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 299,
                    accountNo: '11303001',
                    accTypeId: 1,
                    accountName: 'Advance Income Tax-Trade Supplier(11303001)',
                    parentAccountNo: null,
                    parentAccountBalance: '101505.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              },
              {
                accountId: 0,
                accountNo: '11305',
                accTypeId: 1,
                accountName: 'Other Advances and Prepayments(11305)',
                parentAccountNo: null,
                parentAccountBalance: '-2000.00',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 309,
                    accountNo: '11305001',
                    accTypeId: 1,
                    accountName: 'Advance to Employees(11305001)',
                    parentAccountNo: null,
                    parentAccountBalance: '-2000.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    accountId: 0,
    accountNo: '20000',
    accTypeId: 2,
    accountName: 'Liablities(20000)',
    parentAccountNo: null,
    parentAccountBalance: '-192814029.89',
    preParentAccountBalance: '0.00',
    isParent: 'P',
    transactionDate: '2025-09-09T00:00:00Z',
    lastYearDate: null,
    previousStartDate: '2024-07-01T00:00:00Z',
    subTrees: [
      {
        accountId: 0,
        accountNo: '21000',
        accTypeId: 2,
        accountName: 'Current Liabilities(21000)',
        parentAccountNo: null,
        parentAccountBalance: '-192814029.89',
        preParentAccountBalance: '0.00',
        isParent: 'P',
        transactionDate: '2025-09-09T00:00:00Z',
        lastYearDate: null,
        previousStartDate: '2024-07-01T00:00:00Z',
        subTrees: [
          {
            accountId: 0,
            accountNo: '21100',
            accTypeId: 2,
            accountName: 'Trade and Other Payables(21100)',
            parentAccountNo: null,
            parentAccountBalance: '-192814029.89',
            preParentAccountBalance: '0.00',
            isParent: 'P',
            transactionDate: '2025-09-09T00:00:00Z',
            lastYearDate: null,
            previousStartDate: '2024-07-01T00:00:00Z',
            subTrees: [
              {
                accountId: 0,
                accountNo: '21101',
                accTypeId: 2,
                accountName: 'Advance from Customer(21101)',
                parentAccountNo: null,
                parentAccountBalance: '-550245480.98',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 347,
                    accountNo: '21101001',
                    accTypeId: 2,
                    accountName: 'Advance from B2B Customer(21101001)',
                    parentAccountNo: null,
                    parentAccountBalance: '-513545480.98',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 349,
                    accountNo: '21101002',
                    accTypeId: 2,
                    accountName: 'Advance from API Customer(21101002)',
                    parentAccountNo: null,
                    parentAccountBalance: '-36700000.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              },
              {
                accountId: 0,
                accountNo: '21102',
                accTypeId: 2,
                accountName: 'Accounts Payables(21102)',
                parentAccountNo: null,
                parentAccountBalance: '528058600.00',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 351,
                    accountNo: '21102001',
                    accTypeId: 2,
                    accountName: 'Trade Payable(21102001)',
                    parentAccountNo: null,
                    parentAccountBalance: '528058600.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              },
              {
                accountId: 0,
                accountNo: '21103',
                accTypeId: 2,
                accountName: 'Other Payables(21103)',
                parentAccountNo: null,
                parentAccountBalance: '-171134070.91',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 628,
                    accountNo: '21103016',
                    accTypeId: 2,
                    accountName: 'Temporary Account- Opening Balance(21103016)',
                    parentAccountNo: null,
                    parentAccountBalance: '-171134070.91',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              },
              {
                accountId: 0,
                accountNo: '21104',
                accTypeId: 2,
                accountName: 'Accruals(21104)',
                parentAccountNo: null,
                parentAccountBalance: '506922.00',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 630,
                    accountNo: '21104011',
                    accTypeId: 2,
                    accountName: 'Electricity Bill Payable- NESCO(21104011)',
                    parentAccountNo: null,
                    parentAccountBalance: '2933.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 632,
                    accountNo: '21104012',
                    accTypeId: 2,
                    accountName: 'Internet Bill Payable-Link3(21104012)',
                    parentAccountNo: null,
                    parentAccountBalance: '924.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 634,
                    accountNo: '21104013',
                    accTypeId: 2,
                    accountName:
                      'Guest Entertainment Expense Payable(21104013)',
                    parentAccountNo: null,
                    parentAccountBalance: '1394.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 636,
                    accountNo: '21104014',
                    accTypeId: 2,
                    accountName:
                      'Repair & Maintenance Expense Payable(21104014)',
                    parentAccountNo: null,
                    parentAccountBalance: '2690.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 638,
                    accountNo: '21104015',
                    accTypeId: 2,
                    accountName: 'Gardening Expense Payable(21104015)',
                    parentAccountNo: null,
                    parentAccountBalance: '1425.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 640,
                    accountNo: '21104016',
                    accTypeId: 2,
                    accountName: 'Office Refreshment Expense Payable(21104016)',
                    parentAccountNo: null,
                    parentAccountBalance: '3630.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 646,
                    accountNo: '21104018',
                    accTypeId: 2,
                    accountName: 'Office Supplies Expense Payable(21104018)',
                    parentAccountNo: null,
                    parentAccountBalance: '7145.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 648,
                    accountNo: '21104019',
                    accTypeId: 2,
                    accountName:
                      'Staff Entertainment Expense Payable(21104019)',
                    parentAccountNo: null,
                    parentAccountBalance: '637.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 650,
                    accountNo: '21104020',
                    accTypeId: 2,
                    accountName:
                      'Printing & Stationery Expense Payable(21104020)',
                    parentAccountNo: null,
                    parentAccountBalance: '2314.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 656,
                    accountNo: '21104022',
                    accTypeId: 2,
                    accountName:
                      'Lunch Bill Payable- Tanvir Catering(21104022)',
                    parentAccountNo: null,
                    parentAccountBalance: '24000.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 658,
                    accountNo: '21104023',
                    accTypeId: 2,
                    accountName: 'Lunch Bill Payable- Other Supplier(21104023)',
                    parentAccountNo: null,
                    parentAccountBalance: '9300.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 662,
                    accountNo: '21104025',
                    accTypeId: 2,
                    accountName: 'Courier & Postage Bill Payable(21104025)',
                    parentAccountNo: null,
                    parentAccountBalance: '110.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 664,
                    accountNo: '21104026',
                    accTypeId: 2,
                    accountName: 'Sales Staff TA/DA Payable(21104026)',
                    parentAccountNo: null,
                    parentAccountBalance: '117290.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 666,
                    accountNo: '21104027',
                    accTypeId: 2,
                    accountName: 'Electricity Bill Payable- DESCO(21104027)',
                    parentAccountNo: null,
                    parentAccountBalance: '46697.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 668,
                    accountNo: '21104028',
                    accTypeId: 2,
                    accountName: 'Night Duty Allowance Payable(21104028)',
                    parentAccountNo: null,
                    parentAccountBalance: '17850.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 675,
                    accountNo: '21104029',
                    accTypeId: 2,
                    accountName: 'Office Cleaning Payable(21104029)',
                    parentAccountNo: null,
                    parentAccountBalance: '21990.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 677,
                    accountNo: '21104030',
                    accTypeId: 2,
                    accountName: 'Night Pick and Drop Payable(21104030)',
                    parentAccountNo: null,
                    parentAccountBalance: '38216.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 679,
                    accountNo: '21104031',
                    accTypeId: 2,
                    accountName: 'COO Car Rental Expense Payable(21104031)',
                    parentAccountNo: null,
                    parentAccountBalance: '61270.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 681,
                    accountNo: '21104032',
                    accTypeId: 2,
                    accountName:
                      'Banani Head Office Service Charge Payable(21104032)',
                    parentAccountNo: null,
                    parentAccountBalance: '27000.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 683,
                    accountNo: '21104033',
                    accTypeId: 2,
                    accountName:
                      "Employee's Life Insurance - Astha Life Insurance Com. Ltd.(21104033)",
                    parentAccountNo: null,
                    parentAccountBalance: '15236.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 389,
                    accountNo: '21104004',
                    accTypeId: 2,
                    accountName: 'Support Staff Overtime Payable(21104004)',
                    parentAccountNo: null,
                    parentAccountBalance: '18143.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 391,
                    accountNo: '21104005',
                    accTypeId: 2,
                    accountName: 'Withholding VAT Payable(21104005)',
                    parentAccountNo: null,
                    parentAccountBalance: '11998.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 393,
                    accountNo: '21104006',
                    accTypeId: 2,
                    accountName: 'Withholding Tax Payable(21104006)',
                    parentAccountNo: null,
                    parentAccountBalance: '59730.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  },
                  {
                    accountId: 395,
                    accountNo: '21104007',
                    accTypeId: 2,
                    accountName: 'Consultancy Fees Payable(21104007)',
                    parentAccountNo: null,
                    parentAccountBalance: '15000.00',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    accountId: 0,
    accountNo: '30000',
    accTypeId: 3,
    accountName: 'Equity(30000)',
    parentAccountNo: null,
    parentAccountBalance: '9827873.91',
    preParentAccountBalance: '0.00',
    isParent: 'P',
    transactionDate: '2025-09-09T00:00:00Z',
    lastYearDate: null,
    previousStartDate: '2024-07-01T00:00:00Z',
    subTrees: [
      {
        accountId: 0,
        accountNo: '31000',
        accTypeId: 3,
        accountName: 'Equity(31000)',
        parentAccountNo: null,
        parentAccountBalance: '9827873.91',
        preParentAccountBalance: '0.00',
        isParent: 'P',
        transactionDate: '2025-09-09T00:00:00Z',
        lastYearDate: null,
        previousStartDate: '2024-07-01T00:00:00Z',
        subTrees: [
          {
            accountId: 0,
            accountNo: '31100',
            accTypeId: 3,
            accountName: 'Equity(31100)',
            parentAccountNo: null,
            parentAccountBalance: '9827873.91',
            preParentAccountBalance: '0.00',
            isParent: 'P',
            transactionDate: '2025-09-09T00:00:00Z',
            lastYearDate: null,
            previousStartDate: '2024-07-01T00:00:00Z',
            subTrees: [
              {
                accountId: 0,
                accountNo: '31101',
                accTypeId: 3,
                accountName: 'Equity(31101)',
                parentAccountNo: null,
                parentAccountBalance: '9827873.91',
                preParentAccountBalance: '0.00',
                isParent: 'P',
                transactionDate: '2025-09-09T00:00:00Z',
                lastYearDate: null,
                previousStartDate: '2024-07-01T00:00:00Z',
                subTrees: [
                  {
                    accountId: 4000,
                    accountNo: '31101002',
                    accTypeId: 3,
                    accountName: 'Current Year PL(31101002)',
                    parentAccountNo: null,
                    parentAccountBalance: '9827873.91',
                    preParentAccountBalance: '0.00',
                    isParent: 'C',
                    transactionDate: '2025-09-09T00:00:00Z',
                    lastYearDate: null,
                    previousStartDate: '2024-07-01T00:00:00Z',
                    subTrees: null
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
];

export const handleNewExcelExport = () => {
  const flatData = flattenTree(treeData);

  // Convert to worksheet
  const ws = XLSX.utils.json_to_sheet(flatData);

  // Apply number formatting (comma separator, 2 decimal places)
  for (let cell in ws) {
    if (cell[0] === '!') continue;

    // column B = parentAccountBalance

    // if (cell.match(/^B[0-9]+$/)) {
    if (/^B\d+$/.test(cell)) {
      ws[cell].t = 'n'; // force numeric
      ws[cell].z = '#,##0.00'; // Excel number format
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Accounts');
  XLSX.writeFile(wb, 'Accounts.xlsx');
};

