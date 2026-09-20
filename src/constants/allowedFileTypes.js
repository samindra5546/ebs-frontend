/**
 * The ONLY file types this application accepts for upload, anywhere.
 *
 * Deliberately narrow and centralised. Before this existed, each uploader
 * carried its own hand-written list and they had all drifted apart - some
 * allowed `.gif`, some `.tsv`, some the whole legacy Excel family
 * (`.xlt`/`.xlm`/`.xla`/`.xlc`/`.xlw`), and several allowed **`.svg`**.
 *
 * `.svg` is excluded on purpose: an SVG is an XML document that can carry
 * `<script>`, so serving a user-uploaded one back from our own domain is a
 * stored-XSS vector. Do not add it back to make a logo or icon upload work -
 * convert the asset to PNG instead.
 *
 * Add a new type in ONE place: here. Every uploader and every preview
 * classifier reads from this module.
 */

/** Extensions, lowercase, leading dot. The canonical list. */
export const ALLOWED_FILE_EXTENSIONS = [
  '.png',
  '.jpeg',
  '.jpg',
  '.pdf',
  '.xls',
  '.xlsx',
  '.csv',
  // Plain text, for statement files exported as a flat/delimited dump.
  // Safe to serve back: unlike `.svg` it carries no executable markup, and
  // `text/plain` is inert in a browser.
  '.txt'
];

/**
 * The subset that can be rendered inline in an <img>. Used by preview
 * components to decide between "show it" and "offer a download".
 */
export const ALLOWED_IMAGE_EXTENSIONS = ['.png', '.jpeg', '.jpg'];

/**
 * Raster-only tier for dedicated image uploaders (company logo / favicon).
 * Wider than ALLOWED_FILE_TYPES, which continues to govern attachments. `svg`
 * is excluded here for the same reason it is excluded above.
 */
export const IMAGE_UPLOAD_MIME_BY_EXT = {
  png: ['image/png'],
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  webp: ['image/webp'],
  gif: ['image/gif'],
  ico: ['image/x-icon', 'image/vnd.microsoft.icon']
};

export const DEFAULT_IMAGE_UPLOAD_FORMATS = ['png', 'jpg', 'jpeg'];

export const resolveImageUploadFormats = (formats) => {
  const supported = [
    ...new Set(
      (formats ?? [])
        .map((ext) => String(ext).toLowerCase())
        .filter((ext) => IMAGE_UPLOAD_MIME_BY_EXT[ext])
    )
  ];

  return supported.length ? supported : DEFAULT_IMAGE_UPLOAD_FORMATS;
};

export const buildImageUploadAccept = (formats) =>
  resolveImageUploadFormats(formats).reduce((accept, ext) => {
    IMAGE_UPLOAD_MIME_BY_EXT[ext].forEach((mime) => {
      accept[mime] = [...new Set([...(accept[mime] ?? []), `.${ext}`])];
    });
    return accept;
  }, {});

/**
 * react-dropzone `accept` map.
 *
 * MIME types are enumerated exactly rather than using `image/*`, which would
 * quietly re-admit svg/gif/webp/bmp. The extension arrays matter too:
 * react-dropzone matches on EITHER the MIME type or the filename suffix, which
 * covers the common case of a `.csv` arriving as `text/plain` or
 * `application/vnd.ms-excel` depending on the OS.
 */
export const ALLOWED_FILE_TYPES = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpeg', '.jpg'],
  'application/pdf': ['.pdf'],
  'application/vnd.ms-excel': ['.xls', '.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
    '.xlsx'
  ],
  'text/csv': ['.csv'],
  // `.csv` is listed here too, not just under the Excel/csv MIMEs: some
  // systems report a CSV as `text/plain`, and react-dropzone matches on
  // EITHER the MIME or the suffix.
  'text/plain': ['.txt', '.csv']
};

/** Same list for a plain `<input type="file" accept="...">`. */
export const ALLOWED_FILE_ACCEPT_ATTR = ALLOWED_FILE_EXTENSIONS.join(',');

/** Human-readable, for dropzone hint text and rejection messages. */
export const ALLOWED_FILE_TYPES_LABEL = ALLOWED_FILE_EXTENSIONS.map((ext) =>
  ext.replace('.', '').toUpperCase()
).join(', ');

/**
 * Lowercased extension (with dot) of a filename OR a full URL. Query strings
 * and hashes are stripped, so a signed CDN link still classifies correctly.
 */
export const getFileExtension = (nameOrUrl = '') => {
  const clean = String(nameOrUrl ?? '')
    .split('?')[0]
    .split('#')[0];
  const match = /\.[a-z0-9]+$/i.exec(clean);
  return match?.[0]?.toLowerCase() ?? '';
};

export const isAllowedFile = (nameOrUrl) =>
  ALLOWED_FILE_EXTENSIONS.includes(getFileExtension(nameOrUrl));

export const isPreviewableImage = (nameOrUrl) =>
  ALLOWED_IMAGE_EXTENSIONS.includes(getFileExtension(nameOrUrl));
