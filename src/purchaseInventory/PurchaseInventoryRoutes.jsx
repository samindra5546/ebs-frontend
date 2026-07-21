import { lazy } from '@loadable/component';

// ## Lazy imports
const PurchaseOrderSetup = lazy(
  () => import('./pages/PurchaseOrder/PurchaseOrderSetup')
);
const ProductCategorySetup = lazy(
  () => import('./pages/ProductCategory/ProductCategorySetup')
);
const NewProduct = lazy(() => import('./pages/ProductSetup/NewProduct'));
const WireHouse = lazy(() => import('./pages/WarehouseSetup/WireHouse'));

// ## routes
const PurchaseInventoryRoutes = [
  {
    path: 'purchase-order-setup',
    element: <PurchaseOrderSetup />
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
  }
];

export default PurchaseInventoryRoutes;

