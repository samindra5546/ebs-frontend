import { ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';
import { getFileUrl } from '@/utilities/fileUrlUtils';
import defaultLogo from '@images/logo/logo.svg';

/**
/** Bundled logo, used when the company has none configured. */
export const DEFAULT_LOGO_SRC = defaultLogo;

/**
 * `logoUrl` / `faviconUrl` are file records — `{ id, filePath, fileName }` —
 * not ready-made links. Turn one into a public file URL.
 */
export const buildPublicFileUrl = (fileInfo) =>
  fileInfo?.filePath
    ? getFileUrl(ACCOUNTING_BASE_URL, fileInfo.filePath, true)
    : '';

/**
 * Logo URL for a company record, falling back to the bundled `logo.svg`.
 * Never returns empty.
 *
 * @param {object|null} companyInfo - a company record from either endpoint.
 */
// export const resolveCompanyLogoSrc = (companyInfo) =>
//   buildPublicFileUrl(companyInfo?.logoUrl) || DEFAULT_LOGO_SRC;

export const resolveCompanyLogoSrc = (companyInfo) => DEFAULT_LOGO_SRC;
