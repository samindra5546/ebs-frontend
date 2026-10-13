// Admin module routes - the set in use as of 2026-10-13 (user decision). Every
// other page the old admin panel mounted is commented out in
// src/adminPanel/AdminPanelRoutes.jsx. Mounted by src/security/AdminRoutes.jsx.

// structure
export const MODULE_PATH = 'module';
export const SUBMODULE_PATH = 'submodule';
export const MENU_PATH = 'menu';
export const MENU_ACTION_PATH = 'menu-action';

// permissions
export const MENU_ACTION_PERMISSION_PATH = 'menu-action-permission';
export const PUSH_NOTIFICATION_PERMISSION_PATH = 'push-notification-permission';
export const API_CONSUMER_PATH = 'api-consumer';

// people
export const ROLES_PATH = 'roles';
export const USERS_PATH = 'users';
export const USER_BRANCH_PATH = 'user-branch';
export const USER_BRANCH_MAPPING = 'mapping';

// Not an admin menu: every signed-in user's own profile page, reached from the
// header's profile menu and exempt from menu permissions in UserProvider.
export const USER_PROFILE_PATH = 'user-profile';
