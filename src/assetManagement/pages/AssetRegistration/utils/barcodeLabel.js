// --- other modules ---
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import { nameWithCode } from '../../AssetDisposal/AssetDisposal.config';

/**
 * Asset barcode labels - sizes, content and layout.
 *
 * Every length here is in mm and every font size in pt, so the preview and the
 * printed label are the same numbers (same approach as cheque printing). The
 * barcode encodes the unit's Asset ID (`unitCode`) as CODE128.
 */

export const MM_TO_PX = 96 / 25.4;
const PT_TO_MM = 25.4 / 72;
export const LINE_HEIGHT = 1.2;
export const GAP_MM = 0.6;

// Below this the bars are too short for a handheld scanner to read reliably.
export const MIN_BARCODE_HEIGHT_MM = 6;

// Common thermal / sticker label sizes. padX doubles as the barcode's quiet
// zone, which CODE128 needs on both sides to scan.
export const LABEL_SIZES = [
  {
    id: '38x25',
    label: '38 × 25 mm',
    width: 38,
    height: 25,
    padX: 2,
    padY: 1.5,
    font: { title: 6.5, code: 7, info: 5.5 }
  },
  {
    id: '50x25',
    label: '50 × 25 mm',
    width: 50,
    height: 25,
    padX: 3,
    padY: 1.5,
    font: { title: 7, code: 7.5, info: 6 }
  },
  {
    id: '50x30',
    label: '50 × 30 mm',
    width: 50,
    height: 30,
    padX: 3,
    padY: 2,
    font: { title: 7.5, code: 8, info: 6 }
  },
  {
    id: '60x40',
    label: '60 × 40 mm',
    width: 60,
    height: 40,
    padX: 3.5,
    padY: 2.5,
    font: { title: 9, code: 9, info: 7 }
  }
];

export const PAPER_MODES = [
  { id: 'roll', label: 'Label printer' },
  { id: 'a4', label: 'A4 sheet' }
];

// Optional lines under the barcode, in print order.
export const INFO_LINES = [
  { key: 'serialOrModelNo', label: 'Serial / Model No', prefix: 'S/N' },
  { key: 'location', label: 'Location', prefix: 'Loc' },
  { key: 'assetGroup', label: 'Asset group', prefix: 'Group' },
  { key: 'dateOfAcquisition', label: 'Acquisition date', prefix: 'Acquired' }
];

export const CONTENT_OPTIONS = [
  { key: 'assetName', label: 'Asset name' },
  { key: 'showCode', label: 'Asset ID under the barcode' },
  ...INFO_LINES
];

export const DEFAULT_LABEL_SETTINGS = {
  sizeId: '50x25',
  paper: 'roll',
  content: {
    assetName: true,
    showCode: true,
    serialOrModelNo: true,
    location: false,
    assetGroup: false,
    dateOfAcquisition: false
  }
};

export const labelSizeFor = (sizeId) =>
  LABEL_SIZES.find((size) => size.id === sizeId) ?? LABEL_SIZES[1];

// CODE128 covers printable ASCII; anything else would render no bars at all.
export const isEncodable = (code) =>
  typeof code === 'string' && /^[\x20-\x7E]+$/.test(code);

const lineMm = (pt) => pt * PT_TO_MM * LINE_HEIGHT;
const round1 = (value) => Math.round(value * 10) / 10;

/** Splits the label's height between the text lines and the bars. */
export const computeLabelLayout = (size, content) => {
  const titleMm = content.assetName ? lineMm(size.font.title) + GAP_MM : 0;
  const codeMm = content.showCode ? lineMm(size.font.code) + GAP_MM / 2 : 0;
  const infoCount = INFO_LINES.filter((line) => content[line.key]).length;
  const infoMm = infoCount * lineMm(size.font.info);

  const available =
    size.height - 2 * size.padY - titleMm - codeMm - infoMm - GAP_MM / 2;

  return {
    barcodeWidth: round1(size.width - 2 * size.padX),
    barcodeHeight: round1(Math.max(available, MIN_BARCODE_HEIGHT_MM)),
    isCramped: available < MIN_BARCODE_HEIGHT_MM
  };
};

/** The values printed on one unit's label. */
export const buildLabelData = (asset, unit, index) => ({
  id: unit?.unitId ?? `unit-${index}`,
  code: unit?.unitCode ?? '',
  assetName: asset?.assetName ?? '',
  // A unit without its own serial falls back to the asset's (usually the
  // model number for a batch of identical units).
  serialOrModelNo: unit?.serialOrModelNo || asset?.serialOrModelNo || '',
  location: unit?.location ?? '',
  assetGroup: nameWithCode(asset?.assetGroupName, asset?.assetGroupCode),
  dateOfAcquisition: asset?.dateOfAcquisition
    ? formatDate(asset.dateOfAcquisition)
    : ''
});

/** @page rules for the print frame - it gets no app CSS, only this. */
export const buildLabelPageStyle = (size, paper) => {
  const page =
    paper === 'a4'
      ? '@page { size: A4; margin: 10mm; }'
      : `@page { size: ${size.width}mm ${size.height}mm; margin: 0; }`;

  return `
    ${page}
    html, body { margin: 0 !important; padding: 0 !important; background: #ffffff; }
    *, *::before, *::after { box-sizing: border-box; }
  `;
};

// ----------------------------------------------------------- persistence
// Per browser, because the right label size depends on the printer at hand.
// Viewing preference only - nothing breaks when storage is unavailable.
const STORAGE_KEY = 'usb.assetBarcode.labelSettings';

export const normalizeLabelSettings = (raw) => {
  const content = { ...DEFAULT_LABEL_SETTINGS.content };
  CONTENT_OPTIONS.forEach(({ key }) => {
    if (typeof raw?.content?.[key] === 'boolean')
      content[key] = raw.content[key];
  });

  return {
    sizeId: LABEL_SIZES.some((size) => size.id === raw?.sizeId)
      ? raw.sizeId
      : DEFAULT_LABEL_SETTINGS.sizeId,
    paper: PAPER_MODES.some((mode) => mode.id === raw?.paper)
      ? raw.paper
      : DEFAULT_LABEL_SETTINGS.paper,
    content
  };
};

export const loadLabelSettings = () => {
  try {
    return normalizeLabelSettings(
      JSON.parse(window.localStorage.getItem(STORAGE_KEY))
    );
  } catch {
    return normalizeLabelSettings(null);
  }
};

export const saveLabelSettings = (settings) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Private window / blocked storage - the settings just aren't remembered.
  }
};
