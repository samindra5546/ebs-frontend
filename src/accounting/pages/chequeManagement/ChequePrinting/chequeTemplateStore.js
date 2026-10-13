// --- local ---
import { DEFAULT_CHEQUE_TEMPLATE, normalizeTemplate } from './chequeTemplate';

/**
 * Where the cheque layout lives - INTERIM.
 *
 * Until the layout is stored in the DB it is kept in this browser's
 * localStorage, so it is per browser and per machine; Export / Import is the way
 * to move it between machines. This file is the single seam: swapping these
 * functions for API calls is the whole of the DB migration, since the page only
 * ever sees normalised templates.
 */

const STORAGE_KEY = 'usb.chequePrinting.template';

export const loadChequeTemplate = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return normalizeTemplate(raw ? JSON.parse(raw) : DEFAULT_CHEQUE_TEMPLATE);
  } catch {
    // Unreadable storage (private window, blocked site data, corrupt JSON):
    // fall back to the defaults rather than fail the page.
    return normalizeTemplate(DEFAULT_CHEQUE_TEMPLATE);
  }
};

/** @returns {boolean} false when the browser refused to store it. */
export const saveChequeTemplate = (template) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(template));
    return true;
  } catch {
    return false;
  }
};

export const exportChequeTemplate = (template) => {
  const blob = new Blob([JSON.stringify(template, null, 2)], {
    type: 'application/json'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cheque-layout-${template.id}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

/**
 * Reads a layout file written by `exportChequeTemplate`. Throws on anything
 * that is not one, so a random JSON file cannot silently reset every field to
 * its default.
 */
export const readImportedChequeTemplate = async (file) => {
  const parsed = JSON.parse(await file.text());
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !parsed.elements ||
    !parsed.size
  ) {
    throw new Error('This file is not a cheque layout.');
  }
  return normalizeTemplate(parsed);
};
