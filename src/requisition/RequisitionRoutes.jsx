import { lazy } from "@loadable/component"
import { REQUISITION_APPROVAL__ROUTE_PATH, REQUISITION_CREATION__ROUTE_PATH, REQUISITION_DASHBOARD__ROUTE_PATH, REQUISITION_UPDATE__ROUTE_PATH, REQUISITION_VIEW__ROUTE_PATH } from "./utils/routePathName";

const RequisitionDashboard = lazy(() => import('./pages/RequisitionDashboard'));
const RequisitionCreation = lazy(() => import("./pages/RequisitionCreation")); 
const RequisitionApproval = lazy(() => import("./pages/RequisitionApproval")); 
const RequisitionView = lazy(() => import("./pages/RequisitionView")); 

const RequisitionRoutes = [
  {
    path: REQUISITION_DASHBOARD__ROUTE_PATH,
    element: <RequisitionDashboard />
  },
  {
    path: REQUISITION_CREATION__ROUTE_PATH,
    element: <RequisitionCreation />,
  },
  {
    path: `${REQUISITION_CREATION__ROUTE_PATH}/:id`,
    element: <RequisitionCreation />
  },
  {
    path: REQUISITION_APPROVAL__ROUTE_PATH,
    element: <RequisitionApproval />
  },
  {
    path: `${REQUISITION_APPROVAL__ROUTE_PATH}/:id`,
    element: <RequisitionApproval />
  },
  {
    path: `${REQUISITION_VIEW__ROUTE_PATH}/:id`,
    element: <RequisitionView />
  },
]

export default RequisitionRoutes