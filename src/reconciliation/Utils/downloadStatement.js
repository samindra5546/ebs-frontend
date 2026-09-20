// --- local ---
import reconciliationAxiosInstance from './reconciliationAxiosInstance';

/**
 * Pulls the stored file name out of a `Content-Disposition` header.
 *
 * Handles both spellings servers use - RFC 5987's `filename*=UTF-8''...`
 * (checked first, since it is the one that survives non-ASCII names) and the
 * plain `filename="..."`.
 */
const fileNameFromHeaders = (headers) => {
  const disposition =
    headers?.['content-disposition'] ?? headers?.['Content-Disposition'];
  if (!disposition) return '';

  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
  if (encoded?.[1]) {
    try {
      return decodeURIComponent(encoded[1].trim());
    } catch {
      // Malformed percent-encoding - fall through to the plain form rather
      // than throwing away an otherwise usable download.
    }
  }

  const plain = /filename="?([^";]+)"?/i.exec(disposition);
  return plain?.[1]?.trim() ?? '';
};

/**
 * Downloads one uploaded statement.
 *
 * Fetched as a BLOB through `reconciliationAxiosInstance`, not linked to
 * directly: the endpoint is authenticated, and neither an `<a href>` nor a
 * bare `fetch` can attach the Bearer token that
 * `tokenInterceptorInjection` adds to that instance. Same recipe as
 * `accounting/components/common/useAttachmentPreview.js`.
 *
 * The URL stays RELATIVE so the instance's own baseURL applies - this must go
 * to the reconciliation service, not whichever host a caller might assume.
 *
 * The object URL is revoked in a `finally`, so a failed or cancelled save does
 * not leak it for the lifetime of the document.
 */
const downloadStatement = async ({ url, fallbackFileName }) => {
  const response = await reconciliationAxiosInstance.get(url, {
    responseType: 'blob'
  });

  const objectUrl = window.URL.createObjectURL(response.data);

  try {
    const anchor = document.createElement('a');
    anchor.style.display = 'none';
    anchor.href = objectUrl;
    anchor.download =
      fileNameFromHeaders(response?.headers) || fallbackFileName || 'statement';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    window.URL.revokeObjectURL(objectUrl);
  }
};

export default downloadStatement;
