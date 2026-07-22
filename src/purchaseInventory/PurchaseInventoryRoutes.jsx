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
const WireHouse = lazy(() => import('./pages/WarehouseSetup/WireHouse'));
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
    element: <WireHouse />
  },
  {
    path: 'unit-of-measurement',
    element: <UnitOfMeasurement />
  }
];

export default PurchaseInventoryRoutes;

