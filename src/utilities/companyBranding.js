import { ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';
import { getFileUrl } from '@/utilities/fileUrlUtils';
import defaultLogo from '@images/logo/logo.svg';

/**
/** Bundled logo, used when the company has none configured. */
export const DEFAULT_LOGO_SRC = defaultLogo;

/**
 * `logoUrl` / `faviconUrl` are file records — `{ id, filePath, fileName }` —
 * not ready-made links. Turn one into a public file URL.
 *
 * Currently has no live caller: company files moved behind the protected
 * `/api/File/Download` link, so `resolveCompanyLogoSrc` no longer builds a URL
 * and `useCompanyBranding` exposes the raw favicon record instead of a link.
 * Kept because the commented-out `resolveCompanyLogoSrc` below needs it to be
 * restorable if a public image endpoint returns — don't delete it as dead code.
 */
export const buildPublicFileUrl = (fileInfo) =>
  fileInfo?.filePath
    ? getFileUrl(ACCOUNTING_BASE_URL, fileInfo.filePath, true)
    : '';

/**
 * Logo for `<img src>` — the header, and the login page, where there is no
 * token to attach.
 *
 * Always the bundled `logo.svg`: with company files behind the protected
 * `/api/File/Download` link, no plain `<img>` can authenticate for them. The
 * original public-link version is kept commented below in case a public image
 * endpoint returns.
 *
 * For PDF/report embedding use `resolveCompanyLogoForPdf`, which CAN
 * authenticate.
 */
// export const resolveCompanyLogoSrc = (companyInfo) =>
//   buildPublicFileUrl(companyInfo?.logoUrl) || DEFAULT_LOGO_SRC;

// Takes no argument on purpose - callers still pass `companyInfo` (harmless in
// JS) so the commented version above can be restored without touching them.
export const resolveCompanyLogoSrc = () => DEFAULT_LOGO_SRC;

/**
 * Logo source for PDF/report embedding.
 *
 * A logo destined for a report is always fetched through the **protected**
 * file link (`/api/File/Download`), never the public one — report assets are
 * privileged by definition. That link only answers to a request carrying the
 * Bearer token, so the caller must pull it through `accountingAxiosInstance`;
 * a bare `fetch` or an `<img src>` cannot authenticate and would silently
 * yield no logo.
 *
 * Deliberately does NOT fall back to `DEFAULT_LOGO_SRC`: a report shows the
 * company's own logo or none at all, rather than stamping the bundled house
 * logo onto a customer's document. `buildCompanyHeader` already treats a null
 * logo as a supported state and lays the header out from the name/meta lines
 * alone.
 *
 * Returns a descriptor rather than a bare string so the caller also gets a
 * cache slot: `cacheKey` is the stored `filePath`, which changes whenever the
 * company uploads a new logo, so a swap invalidates the cached encoding on its
 * own.
 *
 * @param {object|null} companyInfo - a company record from either endpoint.
 */
export const resolveCompanyLogoForPdf = (companyInfo) => {
  const filePath = companyInfo?.logoUrl?.filePath;

  return filePath
    ? {
        src: getFileUrl(ACCOUNTING_BASE_URL, filePath, false),
        cacheKey: filePath
      }
    : { src: '', cacheKey: null };
};
