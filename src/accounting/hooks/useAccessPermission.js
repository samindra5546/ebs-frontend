import { useLocation } from 'react-router-dom';
import { useUserContext } from '../../context/UserProvider';
import { AccountingComponentCode } from '../../constants/PermissionComponentCode';

const useAccessPermission = (componentCode = '') => {
  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();
  const actionPath = pathname.split('/').find(Boolean) || '';

  const menu = getAuthorizedMenuByPath(actionPath);
  const menuComponentCodes = menu?.componentCodes || '';

  //#region
  //-----------------remove this block once all the menu has code across app deployment ----------------
  if (!menuComponentCodes)
    return {
      hasViewPermission: true,
      hasAddPermission: true,
      hasUpdatePermission: true,
      hasDeletePermission: true,
      hasDownloadPermission: true,
      // TaxPermission is exclusively backend-driven (not part of the
      // deployment-transition fallback like every other code here) - deny it
      // by default when componentCodes haven't arrived yet, rather than
      // defaulting to allowed.
      hasPermission: componentCode !== AccountingComponentCode.TaxPermission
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
  const hasPermission = menuComponentCodes?.includes(componentCode);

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

