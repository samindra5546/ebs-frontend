// --- third-party packages ---
import { useCallback } from 'react';
import { useLocation } from 'react-router-dom';

// --- other modules ---
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';

// Is `componentCode` among the menu's codes? While a menu has no codes at all
// (permissions not rolled out to it yet) every code is allowed, except
// TaxPermission, which is exclusively backend-driven and so denied by default.
const isCodeGranted = (menuComponentCodes, componentCode) =>
  menuComponentCodes
    ? menuComponentCodes.includes(componentCode)
    : componentCode !== AccountingComponentCode.TaxPermission;

const useMenuComponentCodes = () => {
  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();
  const actionPath = pathname.split('/').find(Boolean) || '';

  const menu = getAuthorizedMenuByPath(actionPath);
  return menu?.componentCodes || '';
};

// One menu lookup, then a checker for any number of codes, with the same rules
// as useAccessPermission. A missing code is not a permission check, so it is
// always allowed. DataTable uses it to hide row actions whose componentCode
// the user lacks (2026-11-17).
export const useComponentCodeCheck = () => {
  const menuComponentCodes = useMenuComponentCodes();

  return useCallback(
    (componentCode) =>
      !componentCode || isCodeGranted(menuComponentCodes, componentCode),
    [menuComponentCodes]
  );
};

const useAccessPermission = (componentCode = '') => {
  const menuComponentCodes = useMenuComponentCodes();

  //#region
  //-----------------remove this block once all the menu has code across app deployment ----------------
  if (!menuComponentCodes)
    return {
      hasViewPermission: true,
      hasAddPermission: true,
      hasUpdatePermission: true,
      hasDeletePermission: true,
      hasDownloadPermission: true,
      hasPermission: isCodeGranted(menuComponentCodes, componentCode)
    };
  //#endregion

  //default permissions
  const hasViewPermission = menuComponentCodes?.includes(
    AccountingComponentCode.View
  );
  const hasAddPermission = menuComponentCodes?.includes(
    AccountingComponentCode.Add
  );
  const hasUpdatePermission = menuComponentCodes?.includes(
    AccountingComponentCode.Update
  );
  const hasDeletePermission = menuComponentCodes?.includes(
    AccountingComponentCode.Delete
  );
  const hasDownloadPermission = menuComponentCodes?.includes(
    AccountingComponentCode.Download
  );

  //special permission
  const hasPermission = isCodeGranted(menuComponentCodes, componentCode);

  return {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission,
    hasDownloadPermission,
    hasPermission
  };
};

export default useAccessPermission;
