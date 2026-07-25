import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from './vfs_fonts';
import { buildCompanyFooter, buildCompanyHeader } from './pdfCompanyHeader';
import { getPdfCompany } from './pdfCompanyStore';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

export const DEFAULT_PAGE_MARGINS = [40, 60, 40, 60];
export const LETTERHEAD_PAGE_MARGINS = [40, 100, 40, 60];

export const defaultDocDef = {
  pageSize: 'A4',
  pageOrientation: 'portrait', //'landscape' || 'portrait'
  pageMargins: DEFAULT_PAGE_MARGINS,
  info: {
    title: 'Report',
    author: 'Samindra Saha',
    subject: '',
    keywords: '',
    creator: 'USB-Matrix',
    producer: 'USB-Matrix'
  },
  styles: {
    header: {
      fontSize: 12,
      bold: true,
      margin: [5, 10]
    }
  },
  defaultStyle: {
    font: 'poppins',
    fontSize: 8
  }
};

export const createDocDef = (
  customConfig = {},
  documentTitle = 'Report',
  companyOverride = null
) => {
  const { company, logoDataUrl } = companyOverride ?? getPdfCompany();

  const companyHeader =
    customConfig.header ?? buildCompanyHeader(company, logoDataUrl);
  const companyFooter = customConfig.footer ?? buildCompanyFooter(company);

  const pageMargins =
    customConfig.pageMargins ??
    (companyHeader ? LETTERHEAD_PAGE_MARGINS : DEFAULT_PAGE_MARGINS);

  return {
    ...defaultDocDef,
    ...customConfig,
    ...(companyHeader ? { header: companyHeader } : {}),
    footer: companyFooter,
    pageMargins,
    info: { ...defaultDocDef.info, ...customConfig.info, title: documentTitle },
    styles: { ...defaultDocDef.styles, ...customConfig.styles },
    defaultStyle: {
      ...defaultDocDef.defaultStyle,
      ...customConfig.defaultStyle
    }
  };
};

/* --------------- USAGE FROM IMPORTING FILE ---------------
const customConfig = {
  info: { title: 'Sales Report' }, // Overrides default title
  styles: {
    header: { fontSize: 14, color: 'blue' } // Custom style
  }
};

const docDef = createDocDef(customConfig);
*/

