import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';

const PermissionWrapper = ({ children, componentCode = '' }) => {
  console.log(componentCode);
  if (!componentCode) return children;

  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();
  const actionPath = pathname.split('/').find(Boolean) || '';

  const menuComponentCodes = useMemo(() => {
    const menu = getAuthorizedMenuByPath(actionPath);
    return menu?.componentCodes || '';
  }, [actionPath, getAuthorizedMenuByPath]);

  if (!menuComponentCodes) return children;

  const hasPermission = menuComponentCodes?.includes(componentCode) || false;

  return hasPermission ? children : null;
};

export default PermissionWrapper;
