import useCompanyBranding from '@/common/hooks/useCompanyBranding';
import { useState } from 'react';

/**
 * @param {{ fetch?: boolean, className?: string }} props - `fetch` allows the
 *   network call when the cache is empty (login page only).
 */
const AuthBrandLogo = ({ fetch = false, className = '' }) => {
  const { logoSrc, companyName, isLoading, handleLogoError } =
    useCompanyBranding({ fetch });
  const [isRendered, setIsRendered] = useState(false);

  if (isLoading) {
    return <div className="auth-brand-logo auth-brand-logo--placeholder" />;
  }

  return (
    <img
      src={logoSrc}
      alt={companyName || 'brand-logo'}
      className={`auth-brand-logo ${isRendered ? 'is-visible' : ''} ${className}`}
      onLoad={() => setIsRendered(true)}
      onError={(event) => {
        handleLogoError(event);
        setIsRendered(true);
      }}
    />
  );
};

export default AuthBrandLogo;
