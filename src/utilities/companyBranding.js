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
 * Public link, because this feeds `<img src>` — including on the login page,
 * where there is no token to attach. For PDF/report embedding use
 * `resolveCompanyLogoForPdf` instead.
 *
 * @param {object|null} companyInfo - a company record from either endpoint.
 */
export const resolveCompanyLogoSrc = (companyInfo) =>
  buildPublicFileUrl(companyInfo?.logoUrl) || DEFAULT_LOGO_SRC;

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
 * Returns a descriptor rather than a bare string so the caller can pick the
 * right transport and cache slot:
 *  - `src`         the URL to fetch
 *  - `isProtected` false for the bundled fallback, which is a same-origin
 *                  Vite asset — it must NOT go through the authenticated
 *                  instance, whose 401 handler can clear storage and reload
 *                  the app. A decorative asset should never log anyone out.
 *  - `cacheKey`    stable identity of this logo, for the encoded-data-URL
 *                  cache. The stored `filePath` changes whenever the company
 *                  uploads a new logo, so a swap invalidates on its own. Null
 *                  for the bundled fallback: Vite inlines it as a `data:` URI
 *                  in a production build, so it costs no request to begin with
 *                  and there is no short, stable string to key it by.
 *
 * @param {object|null} companyInfo - a company record from either endpoint.
 */
export const resolveCompanyLogoForPdf = (companyInfo) => {
  const filePath = companyInfo?.logoUrl?.filePath;

  return filePath
    ? {
        src: getFileUrl(ACCOUNTING_BASE_URL, filePath, false),
        isProtected: true,
        cacheKey: filePath
      }
    : { src: DEFAULT_LOGO_SRC, isProtected: false, cacheKey: null };
};
