import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from './vfs_fonts';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

export const defaultDocDef = {
  pageSize: 'A4',
  pageOrientation: 'portrait', //'landscape' || 'portrait'
  info: {
    title: 'Report',
    author: 'Samindra Saha',
    subject: '',
    keywords: '',
    creator: 'USB-Fintech',
    producer: 'USB-Fintech'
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
  },
  footer: function (currentPage, pageCount) {
    return {
      text: 'Page ' + currentPage.toString() + ' of ' + pageCount,
      alignment: 'right',
      margin: [0, 0, 40, 0],
      fontSize: 6
    };
  }
};

export const createDocDef = (customConfig = {}, documentTitle = 'Report') => {
  return {
    ...defaultDocDef,
    ...customConfig,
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

