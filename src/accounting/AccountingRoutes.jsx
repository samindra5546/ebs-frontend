import { lazy } from "@loadable/component";


/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports
const VoucherEntry = lazy(() => import("./pages/voucher/VoucherEntry"));
const VoucherReview = lazy(() => import("./pages/voucher/VoucherReview"));
//#endregion

const AccountingRoutes = [
  // {
  //   path: "fiscal-year-setup",
  //   element: <FiscalYearSetup />,
  // },
  // {
  //   path: "weekend",
  //   element: <Weekend />,
  // },
  // {
  //   path: "holiday-setup",
  //   element: <HolidaySetup />,
  // },
  // {
  //   path: "branch-setup",
  //   element: <BranchSetupp />,
  // },
  // {
  //   path: "parent-gl",
  //   element: <ParentGL />,
  // },
  // {
  //   path: "subsidiary-gl",
  //   element: <SubsidiaryGL />,
  // },
  // {
  //   path: "chart-of-account",
  //   element: <ChartOfAccounting />,
  // },
  // {
  //   path: "currencysetup",
  //   element: <CurrencySetup />,
  // },
  // {
  //   path: "currency-rate",
  //   element: <CurrencyRate />,
  // },
  // {
  //   path: "policysetup",
  //   element: <PolicySetup />,
  // },
  // {
  //   path: "fiscal-year-closing",
  //   element: <FiscalYearClosing />,
  // },
  {
    path: "voucher-entry",
    element: <VoucherEntry />,
  },
  {
    path: "voucher-review-and-posting",
    element: <VoucherReview />,
  },
  // {
  //   path: "gl-code-mapping",
  //   element: <GlCodeMapping />,
  // },
  // {
  //   path: "cash-flow-statement",
  //   element: <CashFlowStatement />,
  // },

  // {
  //   path: "transaction-report",
  //   element: <TransactionReport />,
  // },
  // {
  //   path: "ledger-report",
  //   element: <LedgerReport />,
  // },
];

export default AccountingRoutes;
