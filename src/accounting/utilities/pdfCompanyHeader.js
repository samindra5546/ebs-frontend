const SIDE_MARGIN = 40;
const LOGO_MAX_WIDTH = 102;
const LOGO_MAX_HEIGHT = 36;
const RULE_COLOR = '#333333';
const RULE_WIDTH = 0.7;
const META_COLOR = '#333333';

const text = (value) => {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
};

const stripProtocol = (url) =>
  text(url)
    .replace(/^https?:\/\//i, '')
    .replace(/\/$/, '');

const joinParts = (parts, separator) => parts.filter(Boolean).join(separator);

const A4_PORTRAIT_WIDTH = 595.28;

const safePageWidth = (pageSize) =>
  Number.isFinite(pageSize?.width) ? pageSize.width : A4_PORTRAIT_WIDTH;

const EMBEDDABLE_IMAGE = /^data:image\/(png|jpe?g);base64,/i;

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];

const isEmbeddableImage = (dataUrl) => {
  if (typeof dataUrl !== 'string' || !EMBEDDABLE_IMAGE.test(dataUrl)) {
    return false;
  }

  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1, dataUrl.indexOf(',') + 17);
  if (base64.length < 16) return false;

  try {
    const decoded = atob(base64);
    const bytes = Array.from(decoded, (char) => char.charCodeAt(0));
    return [PNG_SIGNATURE, JPEG_SIGNATURE].some((signature) =>
      signature.every((byte, index) => bytes[index] === byte)
    );
  } catch {
    return false;
  }
};

const rule = (pageWidth, yOffset) => ({
  canvas: [
    {
      type: 'line',
      x1: 0,
      y1: yOffset,
      x2: pageWidth - SIDE_MARGIN * 2,
      y2: yOffset,
      lineWidth: RULE_WIDTH,
      lineColor: RULE_COLOR
    }
  ]
});

const buildMetaLines = (company) => {
  const website = stripProtocol(company?.website);
  const phone = text(company?.phone);
  const email = text(company?.email);
  const taxId = text(company?.taxId);
  const vatRegistrationNo = text(company?.vatRegistrationNo);

  const contactLine = joinParts(
    [
      website ? `Web: ${website}` : '',
      phone ? `Phone: ${phone}` : '',
      email ? `Email: ${email}` : ''
    ],
    '  |  '
  );

  const registrationLine = joinParts(
    [
      taxId ? `Tax ID: ${taxId}` : '',
      vatRegistrationNo ? `VAT Reg: ${vatRegistrationNo}` : ''
    ],
    '  |  '
  );

  return [contactLine, registrationLine].filter(Boolean).map((text) => ({
    text,
    fontSize: 7,
    color: META_COLOR,
    margin: [0, 1, 0, 0]
  }));
};

export const buildCompanyAddress = (company) =>
  joinParts(
    [
      text(company?.address),
      text(company?.district),
      text(company?.division),
      text(company?.countryName)
    ],
    ', '
  );

export const buildCompanyHeader = (company, logoDataUrl) => {
  if (!company || typeof company !== 'object') return null;

  const logo = isEmbeddableImage(logoDataUrl) ? logoDataUrl : null;
  const companyName = typeof company?.name === 'string' ? company.name : '';
  const metaLines = buildMetaLines(company);

  if (!companyName && !metaLines.length && !logo) return null;

  return (currentPage, pageCount, pageSize) => {
    const detailsStack = [];

    if (companyName) {
      detailsStack.push({ text: companyName, fontSize: 11, bold: true });
    }
    detailsStack.push(...metaLines);

    const columns = [];
    if (logo) {
      columns.push({
        image: logo,
        fit: [LOGO_MAX_WIDTH, LOGO_MAX_HEIGHT],
        width: 'auto'
      });
    }
    columns.push({ stack: detailsStack, width: '*' });

    return {
      margin: [SIDE_MARGIN, 22, SIDE_MARGIN, 0],
      stack: [{ columns, columnGap: 10 }, rule(safePageWidth(pageSize), 8)]
    };
  };
};

export const buildCompanyFooter = (company) => {
  const address = buildCompanyAddress(company);

  return (currentPage, pageCount, pageSize) => {
    const pageNumber = {
      text: `Page ${currentPage} of ${pageCount}`,
      alignment: 'right',
      fontSize: 6,
      width: 'auto'
    };

    if (!address) {
      return { ...pageNumber, margin: [0, 0, SIDE_MARGIN, 0] };
    }

    return {
      margin: [SIDE_MARGIN, 6, SIDE_MARGIN, 0],
      stack: [
        rule(safePageWidth(pageSize), 0),
        {
          columns: [
            { text: address, fontSize: 7, color: META_COLOR, width: '*' },
            pageNumber
          ],
          columnGap: 10,
          margin: [0, 4, 0, 0]
        }
      ]
    };
  };
};
