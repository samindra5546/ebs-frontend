import {
  DEFAULT_LOGO_SRC,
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
      // Raw file record — `{ id, filePath, fileName }` — not a usable link.
      // Nothing consumes it yet, so no URL is built for it: a public link would
      // be wrong now that company files sit behind the protected
      // `/api/File/Download`, and whatever eventually renders the favicon has
      // to decide how to authenticate for it. Named `favicon`, not
      // `faviconSrc`, so it can't be mistaken for something assignable to a
      // `<link href>`.
      favicon: companyInfo?.faviconUrl ?? null,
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
