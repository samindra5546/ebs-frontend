import accountingAxiosInstance from '@/accounting/utils/accountingAxiosInstance';
import {
  setPdfCompany,
  setPdfCompanyLogo
} from '@/accounting/utilities/pdfCompanyStore';
import {
  readCachedPdfLogo,
  writeCachedPdfLogo
} from '@/accounting/utilities/pdfLogoCache';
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

/**
 * Downscale an already-decoded image to a PNG data URL — the only shape pdfmake
 * can embed (see `isEmbeddableImage` in pdfCompanyHeader.js).
 *
 * Takes a **data URL**, not a remote URL: the bytes are fetched separately (see
 * loadLogoDataUrl) because the logo lives behind an authenticated endpoint that
 * an `<img src>` cannot reach. Feeding the Image a data URL also side-steps
 * canvas tainting entirely — no `crossOrigin` handshake, and no dependency on
 * the file server sending CORS headers — so `toDataURL` can't throw.
 *
 * Resolves `null` on any failure (decode, zero dimensions, no 2d context) —
 * never rejects.
 */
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
 * Download the company logo and hand back its bytes as a data URL.
 *
 * `/api/File/Download` only answers to a request carrying the Bearer token, and
 * only accountingAxiosInstance attaches it (see tokenInterceptorInjection).
 * Neither a `fetch` nor an `<img src>` can authenticate, so either would
 * silently yield no logo — that is why the file is pulled as a blob rather than
 * loaded straight into an Image.
 *
 * `responseType: 'blob'` is REQUIRED. Without it axios decodes the body as text
 * and a PNG arrives as mangled UTF-8, which then fails inside FileReader with no
 * obvious cause. Note there is also no `response.ok` to test the way `fetch` had
 * one: axios rejects on non-2xx, so a 401/404 surfaces as a thrown error.
 */
const loadLogoDataUrl = async (src, signal) => {
  const { data: blob } = await accountingAxiosInstance.get(src, {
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
  //
  // `src` is empty when the company has no logo configured — a report shows the
  // company's own logo or none, never the bundled house logo.
  const { src, cacheKey } = useMemo(
    () => resolveCompanyLogoForPdf(companyInfo),
    [companyInfo]
  );

  useEffect(() => {
    if (!src) {
      setPdfCompanyLogo(null);
      return undefined;
    }

    // Survives page loads, so the first report of a session doesn't wait on an
    // authenticated download plus a decode/downscale/re-encode. Keyed on the
    // stored file path, so a newly uploaded logo misses and re-fetches.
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
        const dataUrl = await loadLogoDataUrl(src, controller.signal);

        // Scales down to LOGO_MAX_PX (keeping the PDF small) and converts
        // SVG/WebP to the PNG that pdfmake's `image` node accepts.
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
  }, [src, cacheKey]);
};

export default useSyncPdfCompany;
