import { lazy } from '@loadable/component';

// ## Lazy imports
const PurchaseOrderSetup = lazy(
  () => import('./pages/PurchaseOrder/PurchaseOrderSetup')
);
const PurchaseOrderCreate = lazy(
  () => import('./pages/PurchaseOrder/PurchaseOrderCreate')
);
const ProductCategorySetup = lazy(
  () => import('./pages/ProductCategory/ProductCategorySetup')
);
const NewProduct = lazy(() => import('./pages/ProductSetup/NewProduct'));
const WarehouseList = lazy(() => import('./pages/WarehouseSetup/WarehouseList'));
const WarehouseCreateOrModify = lazy(
  () => import('./pages/WarehouseSetup/WarehouseCreateOrModify')
);
const UnitOfMeasurement = lazy(
  () => import('./pages/UnitOfMeasurement/UnitOfMeasurement')
);

// ## routes
const PurchaseInventoryRoutes = [
  {
    path: 'purchase-order-setup',
    element: <PurchaseOrderSetup />
  },
  {
    path: 'purchase-order-setup/create',
    element: <PurchaseOrderCreate />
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
    element: <UnitOfMeasurement />
  }
];

export default PurchaseInventoryRoutes;

