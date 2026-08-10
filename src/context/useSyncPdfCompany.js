import accountingAxiosInstance from '@/accounting/utils/accountingAxiosInstance';
import {
  setPdfCompany,
  setPdfCompanyLogo
} from '@/accounting/utilities/pdfCompanyStore';
import {
  readCachedPdfLogo,
  writeCachedPdfLogo
} from '@/accounting/utilities/pdfLogoCache';
import axios from 'axios';
import { useEffect, useMemo } from 'react';
import { resolveCompanyLogoForPdf } from '../utilities/companyBranding';

const LOGO_MAX_PX = 420;

const readBlobAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const toSafePngDataUrl = (dataUrl) =>
  new Promise((resolve) => {
    const image = new Image();

    image.onload = () => {
      const { width, height } = image;
      if (!width || !height) return resolve(null);

      const scale = Math.min(1, LOGO_MAX_PX / Math.max(width, height));

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));

      const context = canvas.getContext('2d');
      if (!context) return resolve(null);

      try {
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };

    image.onerror = () => resolve(null);
    image.src = dataUrl;
  });

/**
 * Resolves a logo source to a data URL, picking the transport it needs.
 *
 * `/api/File/Download` only answers to a request carrying the Bearer token, and
 * only accountingAxiosInstance attaches it (see tokenInterceptorInjection) - a
 * `fetch` cannot, which is why this is no longer a fetch. The bundled fallback
 * deliberately uses plain axios: routing a decorative same-origin asset through
 * the authenticated instance would expose it to that instance's 401 handler,
 * which clears storage and reloads the app.
 *
 * `responseType: 'blob'` is REQUIRED - without it axios decodes the body as text
 * and a PNG arrives as mangled UTF-8, which then fails inside FileReader with no
 * obvious cause. Note there is also no `response.ok` to test the way `fetch` had
 * one: axios rejects on non-2xx, so a 401/404 surfaces as a thrown error.
 */
const loadLogoDataUrl = async ({ src, isProtected, signal }) => {
  // Vite inlines assets under its 4KB limit, and logo.svg is ~1.1KB - so in a
  // production build the bundled fallback arrives here as a `data:` URI rather
  // than a URL. It is already the encoded bytes, so there is nothing to fetch;
  // requesting it would also be unreliable, since axios's browser adapter is
  // XHR and XHR support for the data: scheme varies by browser.
  if (src.startsWith('data:')) return src;

  const client = isProtected ? accountingAxiosInstance : axios;
  const { data: blob } = await client.get(src, {
    responseType: 'blob',
    signal
  });

  return readBlobAsDataUrl(blob);
};

const useSyncPdfCompany = (companyInfo) => {
  useEffect(() => {
    setPdfCompany(companyInfo ?? null);
  }, [companyInfo]);

  // Destructured into primitives on purpose: the effect below must re-run when
  // the logo actually changes, not every time React Query hands back a fresh
  // `companyInfo` object reference for identical data.
  const { src, isProtected, cacheKey } = useMemo(
    () => resolveCompanyLogoForPdf(companyInfo),
    [companyInfo]
  );

  useEffect(() => {
    if (!src) {
      setPdfCompanyLogo(null);
      return undefined;
    }

    // Survives page loads, so the first report of a session doesn't wait on a
    // download plus a decode/downscale/re-encode. Keyed on the stored file
    // path, so a newly uploaded logo misses and refetches.
    const cached = readCachedPdfLogo(cacheKey);
    if (cached) {
      setPdfCompanyLogo(cached);
      return undefined;
    }

    // Aborts a request still in flight when the logo changes or the provider
    // unmounts, rather than letting it finish and be discarded.
    const controller = new AbortController();
    let cancelled = false;

    const encodeLogo = async () => {
      try {
        const dataUrl = await loadLogoDataUrl({
          src,
          isProtected,
          signal: controller.signal
        });

        // Still needed even though we already hold the bytes: this scales down
        // to LOGO_MAX_PX (keeping the PDF small) and converts SVG/WebP to the
        // PNG that pdfmake's `image` node accepts. Going via a data URL rather
        // than pointing an <img> at the URL is also what keeps the canvas
        // untainted, so toDataURL() can't throw a SecurityError.
        const safeDataUrl = await toSafePngDataUrl(dataUrl);
        if (cancelled) return;

        setPdfCompanyLogo(safeDataUrl);
        writeCachedPdfLogo(cacheKey, safeDataUrl);
      } catch {
        // Includes the abort above, which is already guarded by `cancelled`.
        if (!cancelled) setPdfCompanyLogo(null);
      }
    };

    encodeLogo();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [src, isProtected, cacheKey]);
};

export default useSyncPdfCompany;
