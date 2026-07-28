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
const StockSummaryReport = lazy(
  () => import('./pages/StockSummaryReport/StockSummaryReport')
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
    path: 'product-category-setup',
    element: <ProductCategorySetup />
  },
  {
    path: 'product-setup',
    element: <NewProduct />
  },
  {
    path: 'wirehouse-setup',
    element: <WarehouseList />
  },
  {
    path: 'wirehouse-setup/create',
    element: <WarehouseCreateOrModify />
  },
  {
    path: 'wirehouse-setup/update',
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
    path: 'stock-wise-value-summary',
    element: <StockSummaryReport />
  }
];

export default PurchaseInventoryRoutes;
