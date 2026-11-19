// Paths and settings for the permission-matrix tool. Paths come from this file's
// own location, so the tool runs the same from any folder.
// Everything the tool writes (downloads, reports) lives in workspace.local/,
// which git ignores and Docker skips. Nothing in there is ever deleted by the
// tool; remove old files yourself when you no longer want them.

import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TOOL_DIR = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const MATRIX_SCRIPT = path.join(TOOL_DIR, 'matrix.mjs');
export const REPO_ROOT = path.resolve(TOOL_DIR, '..', '..');
// MATRIX_WORKDIR / MATRIX_ENV_FILE move what the tool writes and reads (used by tests).
export const WORK_DIR = process.env.MATRIX_WORKDIR
  ? path.resolve(process.env.MATRIX_WORKDIR)
  : path.join(TOOL_DIR, 'workspace.local');
export const ENV_FILE = process.env.MATRIX_ENV_FILE ? path.resolve(process.env.MATRIX_ENV_FILE) : path.join(REPO_ROOT, '.env');
export const CONFIG_FILE = path.join(WORK_DIR, 'config.json');
export const DOWNLOAD_DIR = path.join(WORK_DIR, 'downloads');
export const SNAPSHOT_DIR = path.join(WORK_DIR, 'snapshots');
export const REPORT_DIR = path.join(WORK_DIR, 'reports');

/** The .env key holding the sheet's link. Not VITE_-prefixed, so Vite never puts it in the app. */
export const LINK_KEY = 'PERMISSION_SHEET_LINK';

export const DEFAULT_SHEETS = { modules: 'Modules', submodules: 'Submodules', menu: 'Menu', actions: 'Menu Actions' };

/** One key from a .env file (KEY=value, optional quotes and "export "). */
async function readEnvKey(file, name) {
  if (!existsSync(file)) return '';
  for (const line of (await readFile(file, 'utf8')).split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (match?.[1] !== name) continue;
    const value = match[2].trim();
    const quoted = value.match(/^(['"])(.*)\1$/);
    return quoted ? quoted[2] : value.replace(/\s+#.*$/, '');
  }
  return '';
}

export async function loadConfig() {
  // config.json is optional; it only renames the tabs the tool reads.
  let fileConfig = {};
  if (existsSync(CONFIG_FILE)) {
    try {
      fileConfig = JSON.parse(await readFile(CONFIG_FILE, 'utf8'));
    } catch (error) {
      throw new Error(`${CONFIG_FILE} is not valid JSON: ${error.message}`);
    }
  }
  return {
    // A key set in the shell wins over the .env file.
    link: process.env[LINK_KEY] || (await readEnvKey(ENV_FILE, LINK_KEY)),
    sheets: { ...DEFAULT_SHEETS, ...(fileConfig.sheets ?? {}) }
  };
}
