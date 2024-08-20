import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';

const PermissionWrapper = ({ children, componentKey = '' }) => {
  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();
  const actionPath = pathname.split('/').find(Boolean);

  const authorizedMenu = useMemo(
    () => getAuthorizedMenuByPath(actionPath ?? ''),
    [actionPath, getAuthorizedMenuByPath]
  );

  const hasPermission = useMemo(
    () => authorizedMenu?.actionComponents?.includes(componentKey) ?? false,
    [authorizedMenu, componentKey]
  );

  return hasPermission ? children : null;
};

export default PermissionWrapper;
