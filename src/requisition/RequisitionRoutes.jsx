import { lazy } from "@loadable/component"
import { REUISITION_APPROVAL__ROUTE_PATH, REUISITION_CREATION__ROUTE_PATH, REUISITION_DASHBOARD__ROUTE_PATH, REUISITION_UPDATE__ROUTE_PATH } from "./utils/routePathName";

const RequisitionDashboard = lazy(() => import('./pages/RequisitionDashboard'));
const RequisitionCreation = lazy(() => import("./pages/RequisitionCreation")); 
const RequisitionApproval = lazy(() => import("./pages/RequisitionApproval")); 

const RequisitionRoutes = [
  {
    path: REUISITION_DASHBOARD__ROUTE_PATH,
    element: <RequisitionDashboard />
  },
  {
    path: REUISITION_CREATION__ROUTE_PATH,
    element: <RequisitionCreation />,
  },
  {
    path: `${REUISITION_DASHBOARD__ROUTE_PATH}/${REUISITION_UPDATE__ROUTE_PATH}/:id`,
    element: <RequisitionCreation />
  },
  {
    path: REUISITION_APPROVAL__ROUTE_PATH,
    element: <RequisitionApproval />
  },
]

export default RequisitionRoutes