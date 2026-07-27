let company = null;
let logoDataUrl = null;

export const setPdfCompany = (nextCompany) => {
  company = nextCompany ?? null;
};

export const setPdfCompanyLogo = (nextLogoDataUrl) => {
  logoDataUrl = nextLogoDataUrl ?? null;
};

export const getPdfCompany = () => ({ company, logoDataUrl });

export const clearPdfCompany = () => {
  company = null;
  logoDataUrl = null;
};
