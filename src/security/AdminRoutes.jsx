// --- third-party packages ---
import { lazy } from '@loadable/component';

// --- other modules ---
import AccountingAdminOutlet from '@/outlets/AccountingAdminOutlet';
import AdminPanelOutlet from '@/outlets/AdminPanelOutlet';

// --- local ---
import {
  API_CONSUMER_PATH,
  MENU_ACTION_PATH,
  MENU_ACTION_PERMISSION_PATH,
  MENU_PATH,
  MODULE_PATH,
  PUSH_NOTIFICATION_PERMISSION_PATH,
  ROLES_PATH,
  SUBMODULE_PATH,
  USER_BRANCH_MAPPING,
  USER_BRANCH_PATH,
  USER_PROFILE_PATH,
  USERS_PATH
} from './helpers/pathName';

/**
 * The Admin module's route list - every admin page in use (2026-10-13), in
 * one place, the way AccountingRoutes.jsx holds accounting's. Path constants
 * live in ./helpers/pathName.js.
 *
 * Two pages are not under src/security and keep their own backend: each is
 * wrapped in the outlet that provides its module's query client, so moving
 * the route here changed nothing about which server it talks to.
 *
 * Always convert imports to lazy imports.
 */

//#region structure
const Modules = lazy(() => import('./pages/Module/Modules'));
const Submodule = lazy(() => import('./pages/Submodule/Submodule'));
const Menus = lazy(() => import('./pages/Menu/Menus'));
const MenuActionPage = lazy(() => import('./pages/MenuAction/MenuActionPage'));
//#endregion

//#region permissions
const MenuActionPermissionPage = lazy(
  () => import('./pages/MenuActionPermission/MenuActionPermissionPage')
);
const PushNotificationPermission = lazy(
  () => import('@/adminPanel/pages/PushNotificationPermission')
);
const APIConsumer = lazy(() => import('./pages/APIConsumer'));
//#endregion

//#region people
const Roles = lazy(() => import('./pages/Role/Roles'));
const Users = lazy(() => import('./pages/Users/Users'));
const UserBranch = lazy(
  () =>
    import('@accounting/pages/centralconfiguration/userBranchRoleMap/UserBranch')
);
const UserBranchMap = lazy(
  () =>
    import('@accounting/pages/centralconfiguration/userBranchRoleMap/UserBranchMap')
);
const UserProfile = lazy(() => import('./pages/UserProfile/UserProfile'));
//#endregion

const AdminRoutes = [
  // structure
  { path: MODULE_PATH, element: <Modules /> },
  { path: SUBMODULE_PATH, element: <Submodule /> },
  { path: MENU_PATH, element: <Menus /> },
  { path: MENU_ACTION_PATH, element: <MenuActionPage /> },

  // permissions
  { path: MENU_ACTION_PERMISSION_PATH, element: <MenuActionPermissionPage /> },
  {
    // src/adminPanel page - admin-panel backend.
    path: '',
    element: <AdminPanelOutlet />,
    children: [
      {
        path: PUSH_NOTIFICATION_PERMISSION_PATH,
        element: <PushNotificationPermission />
      }
    ]
  },
  { path: API_CONSUMER_PATH, element: <APIConsumer /> },

  // people
  { path: ROLES_PATH, element: <Roles /> },
  { path: USERS_PATH, element: <Users /> },
  {
    // src/accounting pages - accounting backend.
    path: '',
    element: <AccountingAdminOutlet />,
    children: [
      { path: USER_BRANCH_PATH, element: <UserBranch /> },
      {
        path: `${USER_BRANCH_PATH}/${USER_BRANCH_MAPPING}`,
        element: <UserBranchMap />
      },
      { path: `${USER_BRANCH_PATH}/:id`, element: <UserBranchMap /> }
    ]
  },
  { path: USER_PROFILE_PATH, element: <UserProfile /> }
];

export default AdminRoutes;
