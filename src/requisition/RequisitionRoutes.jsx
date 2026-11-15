import { lazy } from '@loadable/component';
import {
  REQUISITION_APPROVAL__ROUTE_PATH,
  REQUISITION_CREATION__ROUTE_PATH,
  REQUISITION_DASHBOARD__ROUTE_PATH,
  // REQUISITION_UPDATE__ROUTE_PATH,
  REQUISITION_VIEW__ROUTE_PATH,
  REQUISITION_REPORTS,
  REQUISITION_CONFIG,
  REQUISITION_CONFIG_CREATE,
  REQUISITION_CONFIG_UPDATE,
  REQUISITION_DEPARTMENT,
  REQUISITION_UNIT
} from './utils/routePathName';

const RequisitionDashboard = lazy(() => import('./pages/RequisitionDashboard'));
const RequisitionCreation = lazy(() => import('./pages/RequisitionCreation'));
const RequisitionApproval = lazy(() => import('./pages/RequisitionApproval'));
const RequisitionView = lazy(() => import('./pages/RequisitionView'));
const RequisitionReports = lazy(() => import('./pages/RequisitionReports'));
const Configuration = lazy(() => import('./pages/Configuration'));
const ApproverConfigCreate = lazy(() => import('./pages/ApproverConfigCreate'));
const DepartmentInfo = lazy(() => import('./pages/DepartmentInfo'));
const RequisitionUnit = lazy(() => import('./pages/RequisitionUnit'));
const RequisitionRoutes = [
  {
    path: REQUISITION_DASHBOARD__ROUTE_PATH,
    element: <RequisitionDashboard />
  },
  {
    path: REQUISITION_CREATION__ROUTE_PATH,
    element: <RequisitionCreation />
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
  {
    path: REQUISITION_REPORTS,
    element: <RequisitionReports />
  },
  {
    path: `${REQUISITION_CONFIG}`,
    element: <Configuration />
  },
  {
    path: REQUISITION_CONFIG_CREATE,
    element: <ApproverConfigCreate />
  },
  {
    path: REQUISITION_CONFIG_UPDATE,
    element: <ApproverConfigCreate />
  },
  {
    path: `${REQUISITION_DEPARTMENT}`,
    element: <DepartmentInfo />
  },
  {
    path: `${REQUISITION_UNIT}`,
    element: <RequisitionUnit />
  }
];

export default RequisitionRoutes;
