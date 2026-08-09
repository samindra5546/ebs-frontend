import {
  setPdfCompany,
  setPdfCompanyLogo
} from '@/accounting/utilities/pdfCompanyStore';
import { useEffect, useMemo } from 'react';
import { resolveCompanyLogoSrc } from '../utilities/companyBranding';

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

const useSyncPdfCompany = (companyInfo) => {
  useEffect(() => {
    setPdfCompany(companyInfo ?? null);
  }, [companyInfo]);

  const logoUrl = useMemo(
    () => resolveCompanyLogoSrc(companyInfo),
    [companyInfo]
  );

  useEffect(() => {
    if (!logoUrl) {
      setPdfCompanyLogo(null);
      return undefined;
    }

    let cancelled = false;

    const encodeLogo = async () => {
      try {
        const response = await fetch(logoUrl);
        if (!response.ok) {
          if (!cancelled) setPdfCompanyLogo(null);
          return;
        }

        const blob = await response.blob();
        const dataUrl = await readBlobAsDataUrl(blob);
        const safeDataUrl = await toSafePngDataUrl(dataUrl);

        if (!cancelled) setPdfCompanyLogo(safeDataUrl);
      } catch {
        if (!cancelled) setPdfCompanyLogo(null);
      }
    };

    encodeLogo();

    return () => {
      cancelled = true;
    };
  }, [logoUrl]);
};

export default useSyncPdfCompany;
