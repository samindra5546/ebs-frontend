import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';

const FormPermissionWrapper = ({
  children,
  addComponentCode = '',
  updateComponentCode = '',
  isUpdating = false
}) => {
  if (!addComponentCode && !updateComponentCode) return children;

  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();
  const actionPath = pathname.split('/').find(Boolean) || '';

  const menuComponentCodes = useMemo(() => {
    const menu = getAuthorizedMenuByPath(actionPath);
    return menu?.componentCodes || '';
  }, [actionPath, getAuthorizedMenuByPath]);

  if (!menuComponentCodes) return children;

  const hasAddPermission =
    !!addComponentCode && menuComponentCodes.includes(addComponentCode);

  const hasUpdatePermission =
    !!updateComponentCode && menuComponentCodes.includes(updateComponentCode);

  const hasPermission = isUpdating ? hasUpdatePermission : hasAddPermission;

  return (
    <div className={`collapsible ${hasPermission ? 'open' : ''}`}>
      {children}
    </div>
  );
};

export default FormPermissionWrapper;
