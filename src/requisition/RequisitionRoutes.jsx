import { lazy } from "@loadable/component"
import { REQUISITION_APPROVAL__ROUTE_PATH, REQUISITION_CREATION__ROUTE_PATH, REQUISITION_DASHBOARD__ROUTE_PATH, REQUISITION_UPDATE__ROUTE_PATH } from "./utils/routePathName";
import { DeleteIdProvider } from "./context/DeleteIdContext";

const RequisitionDashboard = lazy(() => import('./pages/RequisitionDashboard'));
const RequisitionCreation = lazy(() => import("./pages/RequisitionCreation")); 
const RequisitionApproval = lazy(() => import("./pages/RequisitionApproval")); 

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
    element: (<DeleteIdProvider>
      <RequisitionCreation />
    </DeleteIdProvider>)
  },
  {
    path: REQUISITION_APPROVAL__ROUTE_PATH,
    element: <RequisitionApproval />
  },
  {
    path: `${REQUISITION_APPROVAL__ROUTE_PATH}/:id`,
    element: <RequisitionApproval />
  },
]

export default RequisitionRoutes