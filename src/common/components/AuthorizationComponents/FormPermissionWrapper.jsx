import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';

const FormPermissionWrapper = ({
  children,
  addComponentCode = '',
  updateComponentCode = '',
  isUpdating = false
}) => {
  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();

  const actionPath = useMemo(() => {
    const parts = pathname.split('/');
    return parts.find(Boolean) || '';
  }, [pathname]);

  const componentCodes = useMemo(() => {
    const menu = getAuthorizedMenuByPath(actionPath);
    return menu?.componentCodes || '';
  }, [actionPath, getAuthorizedMenuByPath]);

  const hasAddPermission = useMemo(() => {
    return addComponentCode && componentCodes.includes(addComponentCode);
  }, [componentCodes, addComponentCode]);

  const hasUpdatePermission = useMemo(() => {
    return updateComponentCode && componentCodes.includes(updateComponentCode);
  }, [componentCodes, updateComponentCode]);

  const hasPermission = isUpdating ? hasUpdatePermission : hasAddPermission;

  return (
    <div className={`collapsible ${hasPermission ? 'open' : ''}`}>
      {children}
    </div>
  );
};

export default FormPermissionWrapper;
