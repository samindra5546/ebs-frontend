/**
 * Build a full attachment URL from an attachment object.
 *
 * The API returns attachments split into `baseUrl` (CDN root, e.g.
 * "https://cdn.usbair.com/") and `filePath` (the object key). The full URL is
 * the two joined, guarding against a double slash when baseUrl has a trailing
 * slash.
 *
 * @param {{ baseUrl?: string, filePath?: string }} [file]
 * @returns {string} the full URL, or '' when either part is missing
 */
export const getAttachmentUrl = (file) => {
  if (!file?.baseUrl || !file?.filePath) return '';
  return `${file.baseUrl.replace(/\/+$/, '')}/${file.filePath.replace(/^\/+/, '')}`;
};

export default getAttachmentUrl;
