import {
  DEFAULT_LOGO_SRC,
  buildPublicFileUrl,
  resolveCompanyLogoSrc
} from '@/utilities/companyBranding';
import {
  getPublicCompanyInfo,
  setPublicCompanyInfo
} from '@/utilities/localStorage';
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import { useEffect, useMemo, useState } from 'react';

/**
 * @param {{ fetch?: boolean }} options - `fetch: true` allows the network call
 */
const useCompanyBranding = ({ fetch = false } = {}) => {
  const [companyInfo, setCompanyInfo] = useState(() => getPublicCompanyInfo());

  const { data, isLoading } = useGET(
    API.getallCompanyPublic,
    {},
    fetch && !companyInfo
  );

  useEffect(() => {
    const fetchedCompany = data?.data?.[0];
    if (fetchedCompany) {
      setPublicCompanyInfo(fetchedCompany);
      setCompanyInfo(fetchedCompany);
    }
  }, [data]);

  const branding = useMemo(
    () => ({
      companyInfo,
      companyName: companyInfo?.name ?? '',
      logoSrc: resolveCompanyLogoSrc(companyInfo),
      defaultLogoSrc: DEFAULT_LOGO_SRC,
      faviconSrc: buildPublicFileUrl(companyInfo?.faviconUrl),
      website: companyInfo?.website ?? '',
      address: companyInfo?.address ?? ''
    }),
    [companyInfo]
  );

  const handleLogoError = (event) => {
    const image = event.currentTarget;
    if (image.dataset.logoFallbackApplied) return;
    image.dataset.logoFallbackApplied = 'true';
    image.src = DEFAULT_LOGO_SRC;
  };

  return {
    ...branding,
    handleLogoError,
    isLoading: fetch && !companyInfo && isLoading
  };
};

export default useCompanyBranding;
