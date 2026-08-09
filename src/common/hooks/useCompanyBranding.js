import { ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';
import { getFileUrl } from '@/utilities/fileUrlUtils';
import {
  getPublicCompanyInfo,
  setPublicCompanyInfo
} from '@/utilities/localStorage';
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import defaultLogo from '@images/logo/logo.svg';
import { useEffect, useMemo, useState } from 'react';

const buildPublicFileUrl = (fileInfo) =>
  fileInfo?.filePath
    ? getFileUrl(ACCOUNTING_BASE_URL, fileInfo.filePath, true)
    : '';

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
      logoSrc: buildPublicFileUrl(companyInfo?.logoUrl) || defaultLogo,
      defaultLogoSrc: defaultLogo,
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
    image.src = defaultLogo;
  };

  return {
    ...branding,
    handleLogoError,
    isLoading: fetch && !companyInfo && isLoading
  };
};

export default useCompanyBranding;
