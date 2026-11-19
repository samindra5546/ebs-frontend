// Downloads the sheet as an .xlsx from the link in .env (PERMISSION_SHEET_LINK).
//
// A Google Sheets link is turned into the address that returns the whole
// workbook as .xlsx; any other link is downloaded as it is.

import { ENV_FILE, LINK_KEY } from './config.mjs';

const isZip = (buffer) => buffer.length > 4 && buffer.readUInt32LE(0) === 0x04034b50;
const withoutExtension = (name) => String(name ?? '').replace(/\.(xlsx|xlsm|xls)$/i, '');

/** The address that returns the whole workbook as .xlsx for a link. */
export function toDownloadUrl(link) {
  let url;
  try {
    url = new URL(String(link ?? '').trim());
  } catch {
    return null;
  }
  // Always the whole workbook as .xlsx (drops single=true / gid).
  const pubPath = url.pathname.match(/^(.*\/spreadsheets\/d\/e\/[^/]+)\/pub(?:html)?\/?$/);
  if (pubPath) return `${url.origin}${pubPath[1]}/pub?output=xlsx`;
  const shared = url.pathname.match(/\/spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{25,})/);
  if (shared) return `${url.origin}/spreadsheets/d/${shared[1]}/export?format=xlsx`;
  return url.toString();
}

/** filename="USB_Matrix_Config.xlsx" / filename*=UTF-8''... -> "USB_Matrix_Config" */
function fileNameFrom(disposition) {
  const encoded = disposition?.match(/filename\*\s*=\s*UTF-8''([^;]+)/i)?.[1];
  if (encoded) return withoutExtension(decodeURIComponent(encoded));
  return withoutExtension(disposition?.match(/filename\s*=\s*"([^"]+)"/i)?.[1] ?? '');
}

/** @returns {Promise<{ buffer: Buffer, title: string, url: string }>} */
export async function downloadSheet(link) {
  const url = toDownloadUrl(link);
  if (!url) throw new Error(`${LINK_KEY} in ${ENV_FILE} is not a link.`);

  let response;
  try {
    response = await fetch(url, { redirect: 'follow' });
  } catch (error) {
    throw new Error(`Could not reach ${new URL(url).host} (${error.cause?.code ?? error.message}). Check the internet connection.`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  if (!response.ok || !isZip(buffer)) {
    const what = response.ok ? 'a web page, not an .xlsx file' : `HTTP ${response.status}`;
    throw new Error(`The link in ${LINK_KEY} (${ENV_FILE}) gave ${what}. Check the link.`);
  }
  return { buffer, title: fileNameFrom(response.headers.get('content-disposition')), url };
}
