// --- third-party packages ---
import { lazy } from '@loadable/component';

// ## Lazy imports
const PurchaseOrderSetup = lazy(
  () => import('./pages/PurchaseOrder/PurchaseOrderSetup')
);
const PurchaseOrderCreateOrModify = lazy(
  () => import('./pages/PurchaseOrder/PurchaseOrderCreateOrModify')
);
const PurchaseOrderDetails = lazy(
  () => import('./pages/PurchaseOrder/PurchaseOrderDetails')
);
const QuotationList = lazy(() => import('./pages/Quotation/QuotationList'));
const QuotationEntry = lazy(() => import('./pages/Quotation/QuotationEntry'));
const ComparativeStatementList = lazy(
  () => import('./pages/ComparativeStatement/ComparativeStatementList')
);
const ComparativeStatementEntry = lazy(
  () => import('./pages/ComparativeStatement/ComparativeStatementEntry')
);
const ComparativeStatementView = lazy(
  () => import('./pages/ComparativeStatement/ComparativeStatementView')
);
const RfqList = lazy(() => import('./pages/RFQ/RfqList'));
const RfqDetails = lazy(() => import('./pages/RFQ/RfqDetails'));
const RfqCreateOrModify = lazy(() => import('./pages/RFQ/RfqCreateOrModify'));
const ProductCategorySetup = lazy(
  () => import('./pages/ProductCategory/ProductCategorySetup')
);
const NewProduct = lazy(() => import('./pages/ProductSetup/NewProduct'));
const WarehouseList = lazy(
  () => import('./pages/WarehouseSetup/WarehouseList')
);
const WarehouseCreateOrModify = lazy(
  () => import('./pages/WarehouseSetup/WarehouseCreateOrModify')
);
const UomList = lazy(() => import('./pages/UnitOfMeasurement/UomList'));
const WarehouseLocationList = lazy(
  () => import('./pages/WarehouseLocation/WarehouseLocationList')
);
const WarehouseLocationCreateOrModify = lazy(
  () => import('./pages/WarehouseLocation/WarehouseLocationCreateOrModify')
);
const StockHistory = lazy(
  () => import('./pages/StockSummaryReport/StockHistory')
);
const StockSummaryReport = lazy(
  () => import('./pages/StockSummaryReport/StockSummaryReport')
);
const WarehouseWiseStockReport = lazy(
  () => import('./pages/WarehouseWiseStockReport/WarehouseWiseStockReport')
);
const PurchaseOrderSummaryReport = lazy(
  () => import('./pages/PurchaseOrderSummaryReport/PurchaseOrderSummaryReport')
);
const PoVsGrnReport = lazy(() => import('./pages/PoVsGrnReport/PoVsGrnReport'));
const StockRequisitionList = lazy(
  () => import('./pages/StockRquisition/StockRequisitionList')
);
const StockRequisitionCreateOrModify = lazy(
  () => import('./pages/StockRquisition/StockRequisitionCreateOrModify')
);
const GrnList = lazy(() => import('./pages/GRN/GrnList'));
const GrnCreateOrModify = lazy(() => import('./pages/GRN/GrnCreateOrModify'));
const GrnView = lazy(() => import('./pages/GRN/GrnView'));
const StockIssueList = lazy(() => import('./pages/StockIssue/StockIssueList'));
const StockRequisitionDetails = lazy(
  () => import('./pages/StockIssue/StockRequisitionDetails')
);
const StockIssueCreateOrModify = lazy(
  () => import('./pages/StockIssue/StockIssueCreateOrModify')
);
const StockAdjustmentList = lazy(
  () => import('./pages/StockAdjustment/StockAdjustmentList')
);
const StockAdjustmentCreateOrModify = lazy(
  () => import('./pages/StockAdjustment/StockAdjustmentCreateOrModify')
);

// ## routes
const PurchaseInventoryRoutes = [
  {
    path: 'purchase-order-setup',
    element: <PurchaseOrderSetup />
  },
  {
    path: 'purchase-order-setup/create',
    element: <PurchaseOrderCreateOrModify />
  },
  {
    path: 'purchase-order-setup/update',
    element: <PurchaseOrderCreateOrModify />
  },
  {
    path: 'purchase-order-setup/details',
    element: <PurchaseOrderDetails />
  },
  {
    path: 'quotation',
    element: <QuotationList />
  },
  {
    path: 'quotation/entry',
    element: <QuotationEntry />
  },
  {
    path: 'comparative-statement',
    element: <ComparativeStatementList />
  },
  {
    path: 'comparative-statement/entry',
    element: <ComparativeStatementEntry />
  },
  {
    path: 'comparative-statement/view',
    element: <ComparativeStatementView />
  },
  {
    path: 'rfq-master',
    element: <RfqList />
  },
  {
    path: 'rfq-master/create',
    element: <RfqCreateOrModify />
  },
  {
    path: 'rfq-master/details',
    element: <RfqDetails />
  },
  {
    path: 'rfq-master/update',
    element: <RfqCreateOrModify />
  },
  {
    path: 'product-category-setup',
    element: <ProductCategorySetup />
  },
  {
    path: 'product-setup',
    element: <NewProduct />
  },
  {
    path: 'warehouse-setup',
    element: <WarehouseList />
  },
  {
    path: 'warehouse-setup/create',
    element: <WarehouseCreateOrModify />
  },
  {
    path: 'warehouse-setup/update',
    element: <WarehouseCreateOrModify />
  },
  {
    path: 'unit-of-measurement',
    element: <UomList />
  },
  {
    path: 'warehouse-location',
    element: <WarehouseLocationList />
  },
  {
    path: 'warehouse-location/create',
    element: <WarehouseLocationCreateOrModify />
  },
  {
    path: 'warehouse-location/update',
    element: <WarehouseLocationCreateOrModify />
  },
  {
    path: 'stock-report',
    element: <StockSummaryReport />
  },
  {
    // Same first path segment as the report, so the same menu permission.
    path: 'stock-report/history/:productId',
    element: <StockHistory />
  },
  {
    path: 'warehouse-wise-stock',
    element: <WarehouseWiseStockReport />
  },
  {
    path: 'purchase-order-summary',
    element: <PurchaseOrderSummaryReport />
  },
  {
    path: 'po-vs-grn',
    element: <PoVsGrnReport />
  },
  {
    path: 'stock-requisition',
    element: <StockRequisitionList />
  },
  {
    path: 'stock-requisition/create',
    element: <StockRequisitionCreateOrModify />
  },
  {
    path: 'stock-requisition/update',
    element: <StockRequisitionCreateOrModify />
  },
  {
    path: 'grn',
    element: <GrnList />
  },
  {
    path: 'grn/create',
    element: <GrnCreateOrModify />
  },
  {
    path: 'grn/view',
    element: <GrnView />
  },
  {
    path: 'grn/update',
    element: <GrnCreateOrModify />
  },
  {
    path: 'stock-issue',
    element: <StockIssueList />
  },
  {
    path: 'stock-issue/create',
    element: <StockIssueCreateOrModify />
  },
  {
    path: 'stock-issue/requisition/:requisitionId',
    element: <StockRequisitionDetails />
  },
  {
    path: 'stock-issue/view',
    element: <StockIssueCreateOrModify />
  },
  {
    path: 'stock-adjustment',
    element: <StockAdjustmentList />
  },
  {
    path: 'stock-adjustment/create',
    element: <StockAdjustmentCreateOrModify />
  },
  {
    path: 'stock-adjustment/update',
    element: <StockAdjustmentCreateOrModify />
  }
];

export default PurchaseInventoryRoutes;
