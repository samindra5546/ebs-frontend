import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';

const PermissionWrapper = ({ children, componentKey = '' }) => {
  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();

  const actionPath = useMemo(() => {
    const parts = pathname.split('/');
    return parts.find(Boolean) || '';
  }, [pathname]);

  const authorizedMenu = useMemo(
    () => getAuthorizedMenuByPath(actionPath ?? ''),
    [actionPath, getAuthorizedMenuByPath]
  );

  const hasPermission = useMemo(
    () => authorizedMenu?.componentCodes?.includes(componentKey) || false,
    [authorizedMenu, componentKey]
  );

  return hasPermission ? children : null;
};

export default PermissionWrapper;
