// --- @accounting module ---
import amountFormatter from '@accounting/utils/other-text';

/**
 * Cheque layout template - the shape that will eventually be stored in the DB.
 *
 * UNITS: every length is in MILLIMETRES, measured from the cheque leaf's
 * top-left corner; every font size is in POINTS. Both are physical units, so
 * the same numbers drive the on-screen designer (converted to px at the current
 * zoom) and the print sheet (written straight out as mm / pt). The preview and
 * the printout therefore cannot drift apart.
 *
 * An element's (x, y) is the top-left corner of its text box.
 *
 * `normalizeTemplate` is the only way a template enters the page - from the
 * defaults, from storage, or from an imported file - and every edit goes back
 * through it, so a stored layout that predates a new property, or one edited by
 * hand, still renders with sane, clamped values.
 */

export const TEMPLATE_SCHEMA_VERSION = 1;

export const MM_TO_PX = 96 / 25.4;
export const PT_TO_MM = 25.4 / 72;

export const CHEQUE_SIZE_LIMITS = {
  width: { min: 80, max: 300 },
  height: { min: 40, max: 150 }
};
const PRINT_OFFSET_LIMIT = 50;

export const PAPER_OPTIONS = [
  { value: 'cheque', label: 'Cheque size' },
  { value: 'a4', label: 'A4 portrait (210 × 297 mm)' }
];
const A4_SIZE = { width: 210, height: 297 };

export const FONT_OPTIONS = [
  { value: 'Arial', label: 'Arial', stack: 'Arial, Helvetica, sans-serif' },
  { value: 'Verdana', label: 'Verdana', stack: 'Verdana, Geneva, sans-serif' },
  { value: 'Tahoma', label: 'Tahoma', stack: 'Tahoma, Geneva, sans-serif' },
  {
    value: 'Times New Roman',
    label: 'Times New Roman',
    stack: '"Times New Roman", Times, serif'
  },
  {
    value: 'Courier New',
    label: 'Courier New',
    stack: '"Courier New", Courier, monospace'
  }
];

export const fontStackFor = (fontFamily) =>
  FONT_OPTIONS.find((option) => option.value === fontFamily)?.stack ??
  FONT_OPTIONS[0].stack;

/** Display order on the canvas, the field picker and the print sheet. */
export const CHEQUE_ELEMENTS = [
  { id: 'date', label: 'Date' },
  { id: 'payee', label: 'Pay to (name)' },
  { id: 'amountInWords', label: 'Amount in words' },
  { id: 'amount', label: 'Amount' },
  { id: 'acPayee', label: 'A/c Payee' }
];

export const elementLabelFor = (id) =>
  CHEQUE_ELEMENTS.find((element) => element.id === id)?.label ?? id;

/**
 * Default: Dutch-Bangla Bank PLC leaf, 7.5" x 3.5".
 *
 * The positions were estimated from a photo of a blank DBBL leaf, so they are a
 * starting point, not a calibration - measure the real leaf, then confirm with
 * an alignment test print.
 */
export const DEFAULT_CHEQUE_TEMPLATE = {
  schemaVersion: TEMPLATE_SCHEMA_VERSION,
  id: 'default-standard',
  name: 'Bank - standard leaf',
  size: { width: 190.5, height: 89 },
  print: { paper: 'cheque', offsetX: 0, offsetY: 0 },
  fontFamily: 'Arial',
  elements: {
    date: {
      x: 137.5,
      y: 16,
      fontSize: 13,
      bold: true,
      digitPitch: 6.2,
      groupGap: 0
    },
    payee: { x: 28, y: 24, fontSize: 12, bold: true, prefix: '', suffix: '' },
    amountInWords: {
      x: 10,
      y: 33,
      fontSize: 12,
      bold: true,
      width: 115,
      firstLineIndent: 30,
      lineHeight: 7,
      prefix: '',
      suffix: ''
    },
    amount: {
      x: 138,
      y: 41.5,
      fontSize: 13,
      bold: true,
      prefix: '**',
      suffix: ''
    },
    acPayee: {
      x: 70,
      y: 13,
      fontSize: 11,
      bold: true,
      text: 'A/c Payee',
      bordered: true
    }
  }
};

// ---------------------------------------------------------------------------
// Editable properties per element. Drives BOTH the properties panel and
// sanitisation, so a property cannot be editable without also being clamped.
// ---------------------------------------------------------------------------

const POSITION = [
  { key: 'x', label: 'Left', type: 'number', unit: 'mm', step: 0.5 },
  { key: 'y', label: 'Top', type: 'number', unit: 'mm', step: 0.5 }
];
const TYPOGRAPHY = [
  {
    key: 'fontSize',
    label: 'Font size',
    type: 'number',
    unit: 'pt',
    step: 0.5,
    min: 6,
    max: 36
  },
  { key: 'bold', label: 'Bold', type: 'boolean' }
];
const AFFIXES = [
  { key: 'prefix', label: 'Prefix', type: 'text', maxLength: 10 },
  { key: 'suffix', label: 'Suffix', type: 'text', maxLength: 10 }
];

export const ELEMENT_PROPERTIES = {
  date: [
    ...POSITION,
    ...TYPOGRAPHY,
    {
      key: 'digitPitch',
      label: 'Digit box width',
      type: 'number',
      unit: 'mm',
      step: 0.1,
      min: 2,
      max: 20,
      hint: 'Distance from one digit box to the next.'
    },
    {
      key: 'groupGap',
      label: 'Extra gap after DD and MM',
      type: 'number',
      unit: 'mm',
      step: 0.5,
      min: 0,
      max: 20
    }
  ],
  payee: [...POSITION, ...TYPOGRAPHY, ...AFFIXES],
  amountInWords: [
    ...POSITION,
    ...TYPOGRAPHY,
    {
      key: 'width',
      label: 'Line width',
      type: 'number',
      unit: 'mm',
      step: 1,
      min: 20,
      max: 300,
      hint: 'Text wraps onto the next line beyond this.'
    },
    {
      key: 'firstLineIndent',
      label: 'First line indent',
      type: 'number',
      unit: 'mm',
      step: 0.5,
      min: 0,
      max: 200,
      hint: 'Starts the first line after the printed "The Sum of Taka".'
    },
    {
      key: 'lineHeight',
      label: 'Line spacing',
      type: 'number',
      unit: 'mm',
      step: 0.5,
      min: 3,
      max: 30
    },
    ...AFFIXES
  ],
  amount: [...POSITION, ...TYPOGRAPHY, ...AFFIXES],
  acPayee: [
    ...POSITION,
    ...TYPOGRAPHY,
    { key: 'text', label: 'Text', type: 'text', maxLength: 30 },
    { key: 'bordered', label: 'Box around text', type: 'boolean' }
  ]
};

// ---------------------------------------------------------------------------
// Sanitisation
// ---------------------------------------------------------------------------

const roundTenth = (value) => Math.round(value * 10) / 10;

const clampNumber = (value, fallback, min = -Infinity, max = Infinity) => {
  const number = typeof value === 'number' ? value : parseFloat(value);
  if (!Number.isFinite(number)) return fallback;
  return roundTenth(Math.min(Math.max(number, min), max));
};

// Positions are bounded by the leaf itself (less 1 mm, so a field can never be
// pushed fully off the edge and become impossible to grab).
const POSITION_AXIS = { x: 'width', y: 'height' };
const maxFor = (property, size) => {
  const axis = POSITION_AXIS[property.key];
  return axis ? size[axis] - 1 : property.max;
};

const sanitizeElement = (id, raw, size) => {
  const defaults = DEFAULT_CHEQUE_TEMPLATE.elements[id];
  const source = raw && typeof raw === 'object' ? raw : {};

  return ELEMENT_PROPERTIES[id].reduce((element, property) => {
    const value = source[property.key];
    const fallback = defaults[property.key];

    if (property.type === 'boolean') {
      element[property.key] = typeof value === 'boolean' ? value : fallback;
    } else if (property.type === 'text') {
      element[property.key] =
        typeof value === 'string'
          ? value.slice(0, property.maxLength)
          : fallback;
    } else {
      element[property.key] = clampNumber(
        value,
        fallback,
        property.min ?? 0,
        maxFor(property, size)
      );
    }
    return element;
  }, {});
};

export const normalizeTemplate = (raw) => {
  const base = DEFAULT_CHEQUE_TEMPLATE;
  const source = raw && typeof raw === 'object' ? raw : {};

  const size = {
    width: clampNumber(
      source.size?.width,
      base.size.width,
      CHEQUE_SIZE_LIMITS.width.min,
      CHEQUE_SIZE_LIMITS.width.max
    ),
    height: clampNumber(
      source.size?.height,
      base.size.height,
      CHEQUE_SIZE_LIMITS.height.min,
      CHEQUE_SIZE_LIMITS.height.max
    )
  };

  const paper = PAPER_OPTIONS.some((o) => o.value === source.print?.paper)
    ? source.print.paper
    : base.print.paper;

  return {
    schemaVersion: TEMPLATE_SCHEMA_VERSION,
    id: typeof source.id === 'string' && source.id ? source.id : base.id,
    name:
      typeof source.name === 'string' && source.name ? source.name : base.name,
    size,
    print: {
      paper,
      offsetX: clampNumber(
        source.print?.offsetX,
        0,
        -PRINT_OFFSET_LIMIT,
        PRINT_OFFSET_LIMIT
      ),
      offsetY: clampNumber(
        source.print?.offsetY,
        0,
        -PRINT_OFFSET_LIMIT,
        PRINT_OFFSET_LIMIT
      )
    },
    fontFamily: FONT_OPTIONS.some((o) => o.value === source.fontFamily)
      ? source.fontFamily
      : base.fontFamily,
    elements: CHEQUE_ELEMENTS.reduce((elements, { id }) => {
      elements[id] = sanitizeElement(id, source.elements?.[id], size);
      return elements;
    }, {})
  };
};

export const updateTemplateElement = (template, id, patch) =>
  normalizeTemplate({
    ...template,
    elements: {
      ...template.elements,
      [id]: { ...template.elements[id], ...patch }
    }
  });

/** Same normaliser, so a smaller leaf pulls out-of-bounds fields back in. */
export const updateTemplateSettings = (template, patch) =>
  normalizeTemplate({
    ...template,
    ...patch,
    size: { ...template.size, ...patch.size },
    print: { ...template.print, ...patch.print }
  });

export const paperSizeFor = (template) =>
  template.print.paper === 'a4' ? A4_SIZE : template.size;

// ---------------------------------------------------------------------------
// What each element prints
// ---------------------------------------------------------------------------

const pad2 = (value) => String(value).padStart(2, '0');

/** DDMMYYYY - one character per printed date box. */
export const formatChequeDateDigits = (value) => {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${pad2(date.getDate())}${pad2(date.getMonth() + 1)}${date.getFullYear()}`;
};

const withAffixes = (text, element) =>
  text ? `${element.prefix ?? ''}${text}${element.suffix ?? ''}` : '';

/**
 * The text each element prints for the current form values. An empty string
 * means "print nothing" - the designer shows a placeholder in its place.
 */
export const buildChequeTexts = (values, template) => {
  const { elements } = template;
  const amount = Number(values?.amount);
  const hasAmount = Number.isFinite(amount) && amount > 0;

  return {
    date: formatChequeDateDigits(values?.chequeDate),
    payee: withAffixes(values?.payeeName?.trim(), elements.payee),
    amountInWords: withAffixes(values?.amountInWords, elements.amountInWords),
    amount: hasAmount
      ? withAffixes(amountFormatter(amount), elements.amount)
      : '',
    acPayee: values?.isAccountPayee ? elements.acPayee.text : ''
  };
};

/** Stand-ins so every field stays visible (and draggable) while empty. */
export const buildChequePlaceholders = (template) => {
  const { elements } = template;
  return {
    date: 'DDMMYYYY',
    payee: withAffixes('Payee name', elements.payee),
    amountInWords: withAffixes(
      'Ten Thousand Five Hundred Taka Only',
      elements.amountInWords
    ),
    amount: withAffixes(amountFormatter(10500), elements.amount),
    acPayee: elements.acPayee.text
  };
};
