import {
  setPdfCompany,
  setPdfCompanyLogo
} from '@/accounting/utilities/pdfCompanyStore';
import { useEffect, useMemo } from 'react';
import { buildPublicFileUrl } from '../utilities/companyBranding';

const LOGO_MAX_PX = 420;

/**
 * Load an image and hand back a downscaled PNG data URL — the only shape
 * pdfmake can embed (see `isEmbeddableImage` in pdfCompanyHeader.js).
 *
 * The browser does the download as a plain image load, so this needs no fetch,
 * axios or React Query. `crossOrigin = 'anonymous'` is what makes the pixels
 * readable: without it the canvas is tainted and `toDataURL` throws.
 *
 * Resolves `null` on any failure (network, CORS, decode) — never rejects.
 */
const toSafePngDataUrl = (src) =>
  new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';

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
    image.src = src;
  });

const logoEncodeCache = new Map();

const encodeLogo = (logoUrl) => {
  if (!logoEncodeCache.has(logoUrl)) {
    const pending = toSafePngDataUrl(logoUrl).then((dataUrl) => {
      if (!dataUrl) logoEncodeCache.delete(logoUrl);
      return dataUrl;
    });

    logoEncodeCache.set(logoUrl, pending);
  }

  return logoEncodeCache.get(logoUrl);
};

const useSyncPdfCompany = (companyInfo) => {
  useEffect(() => {
    setPdfCompany(companyInfo ?? null);
  }, [companyInfo]);


  const logoUrl = useMemo(
    () => buildPublicFileUrl(companyInfo?.logoUrl),
    [companyInfo]
  );

  useEffect(() => {
    if (!logoUrl) {
      setPdfCompanyLogo(null);
      return undefined;
    }

    let cancelled = false;

    encodeLogo(logoUrl).then((safeDataUrl) => {
      if (!cancelled) setPdfCompanyLogo(safeDataUrl);
    });

    return () => {
      cancelled = true;
    };
  }, [logoUrl]);
};

export default useSyncPdfCompany;
