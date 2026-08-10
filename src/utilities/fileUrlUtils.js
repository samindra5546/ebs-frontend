/**
 * Builds a URL to fetch/view a file via the shared `/api/File` endpoint.
 * @param {string} baseUrl - module base URL (e.g. ACCOUNTING_BASE_URL, ASSET_MGMT_BASE_URL)
 * @param {string} filePath - the file's stored path/key
 * @param {boolean} isPublic - true for the public link (`/api/File/Public`); false for the private link (`/api/File/Download`)
 * @returns {string}
 */
export function getFileUrl(baseUrl, filePath, isPublic) {
  return `${baseUrl}/api/File/${isPublic ? 'Public' : 'Download'}?key=${filePath}`;
}
