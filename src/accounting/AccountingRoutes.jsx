import { lazy } from "@loadable/component";
import {
  CASH_FLOW_REPORT_PATH,
  CASH_FLOW_REPORT_PREVIEW_PATH,
} from "../utilities/pathName";

/**
Always convert imports to lazy imports
**/
//#region Components Lazy Imports
// pages
const VoucherEntry = lazy(() => import("./pages/voucher/VoucherEntry"));
const VoucherReview = lazy(() => import("./pages/voucher/VoucherReview"));
const FiscalYearSetup = lazy(() =>
  import("./pages/centralconfiguration/FiscalYearSetup"),
);
const Weekend = lazy(() => import("./pages/centralconfiguration/Weekend"));
const HolidaySetup = lazy(() =>
  import("./pages/centralconfiguration/HolidaySetup"),
);

const BranchSetup = lazy(() =>
  import("./pages/centralconfiguration/BranchSetup"),
);
const ParentGL = lazy(() => import("./pages/centralconfiguration/ParentGL"));
const SubsidiaryGL = lazy(() =>
  import("./pages/centralconfiguration/SubsidiaryGL"),
);
const ChartOfAccounting = lazy(() =>
  import("./pages/centralconfiguration/ChartOfAccounting"),
);
const CurrencySetup = lazy(() =>
  import("./pages/centralconfiguration/CurrencySetup"),
);
const CurrencyRate = lazy(() =>
  import("./pages/centralconfiguration/CurrencyRate"),
);
const PolicySetup = lazy(() =>
  import("./pages/centralconfiguration/PolicySetup"),
);
const FiscalYearClosing = lazy(() =>
  import("./pages/centralconfiguration/FiscalYearClosing"),
);

const GlCodeMapping = lazy(() =>
  import("./pages/centralconfiguration/GlCodeMapping"),
);
const CashFlowStatement = lazy(() =>
  import("./pages/centralconfiguration/CashFlowStatement"),
);

// reports
const FinancialReport = lazy(() => import("./pages/reports/FinancialReport"));

const CashFlowReport = lazy(() => import("./pages/reports/CashFlowReport"));

const TransactionReport = lazy(() =>
  import("./pages/reports/TransactionReport"),
);
const LedgerReport = lazy(() => import("./pages/reports/LedgerReport"));

const TrailBalanceReport = lazy(() =>
  import("./pages/reports/TrailBalanceReport"),
);

// reports preview
const TrailBalanceReportPreview = lazy(() =>
  import("./pages/reports/TrailBalanceReportPreview"),
);

const FinancialReportPreview = lazy(() =>
  import("./pages/reports/FinancialReportPreview"),
);

const CashFlowReportPreview = lazy(() =>
  import("./pages/reports/CashFlowReportPreview"),
);

const TransactionReportPreview = lazy(() =>
  import("./pages/reports/TransactionReportPreview"),
);

const LedgerReportPreview = lazy(() =>
  import("./pages/reports/LedgerReportPreview"),
);

const DayOpenClose = lazy(() =>
  import("./pages/periodicalprocess/DayOpenClose"),
);

//#endregion

const AccountingRoutes = [
  {
    path: "fiscal-year-setup",
    element: <FiscalYearSetup />,
  },
  {
    path: "weekend",
    element: <Weekend />,
  },
  {
    path: "holiday-setup",
    element: <HolidaySetup />,
  },
  {
    path: "branch-setup",
    element: <BranchSetup />,
  },
  {
    path: "parent-gl",
    element: <ParentGL />,
  },
  {
    path: "subsidiary-gl",
    element: <SubsidiaryGL />,
  },
  {
    path: "chart-of-account",
    element: <ChartOfAccounting />,
  },
  {
    path: "currencysetup",
    element: <CurrencySetup />,
  },
  {
    path: "currency-rate",
    element: <CurrencyRate />,
  },
  {
    path: "policysetup",
    element: <PolicySetup />,
  },
  {
    path: "fiscal-year-closing",
    element: <FiscalYearClosing />,
  },
  {
    path: "voucher-entry",
    element: <VoucherEntry />,
  },
  {
    path: "voucher-review-and-posting",
    element: <VoucherReview />,
  },
  {
    path: "gl-code-mapping",
    element: <GlCodeMapping />,
  },
  {
    path: "cash-flow-statement",
    element: <CashFlowStatement />,
  },

  {
    path: "transaction-report",
    element: <TransactionReport />,
  },
  {
    path: "ledger-report",
    element: <LedgerReport />,
  },
  {
    path: "trailbalance-reports",
    element: <TrailBalanceReport />,
  },

  {
    path: "trailBalancePreview",
    element: <TrailBalanceReportPreview />,
  },
  {
    path: "financial-report",
    element: <FinancialReport />,
  },
  {
    path: "financial-report-preview",
    element: <FinancialReportPreview />,
  },
  {
    path: CASH_FLOW_REPORT_PATH,
    element: <CashFlowReport />,
  },
  {
    path: CASH_FLOW_REPORT_PREVIEW_PATH,
    element: <CashFlowReportPreview />,
  },
  {
    path: "transaction-report-preview",
    element: <TransactionReportPreview />,
  },

  {
    path: "ledger-report-preview",
    element: <LedgerReportPreview />,
  },
  {
    path: "day-open-close",
    element: <DayOpenClose />,
  },
];

export default AccountingRoutes;
