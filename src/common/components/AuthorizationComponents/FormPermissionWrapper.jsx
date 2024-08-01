import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';

const FormPermissionWrapper = ({
  children,
  addComponentKey = '',
  updateComponentKey = '',
  isUpdating = false
}) => {
  const { getAuthorizedMenuByPath } = useUserContext();
  const { pathname } = useLocation();

  const actionPath = useMemo(() => {
    const parts = pathname.split('/');
    return parts.find(Boolean) || '';
  }, [pathname]);

  const componentKeys = useMemo(() => {
    const menu = getAuthorizedMenuByPath(actionPath);
    return menu?.componentKeys || '';
  }, [actionPath, getAuthorizedMenuByPath]);

  const hasAddPermission = useMemo(() => {
    return addComponentKey && componentKeys.includes(addComponentKey);
  }, [componentKeys, addComponentKey]);

  const hasUpdatePermission = useMemo(() => {
    return updateComponentKey && componentKeys.includes(updateComponentKey);
  }, [componentKeys, updateComponentKey]);

  const hasPermission = isUpdating ? hasUpdatePermission : hasAddPermission;

  return (
    <div className={`collapsible ${hasPermission ? 'open' : ''}`}>
      {children}
    </div>
  );
};

export default FormPermissionWrapper;
