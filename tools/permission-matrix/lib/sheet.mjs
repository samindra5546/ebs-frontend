// Reads the Menu and Menu Actions tabs into plain records.
// Columns are found by their header names, so a moved or added column does not
// break anything. Row numbers are the real sheet row numbers.

/** Action Name of a folder's only Menu Actions row. */
export const NO_ACTIONS = '(no actions)';

export const norm = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
export const key = (value) => norm(value).toLowerCase();

export const MODULES_HEADER = ['module name'];
export const SUBMODULES_HEADER = ['module name', 'submodule name'];
export const MENU_HEADER = ['module', 'menu name', 'frontend route'];
export const ACTIONS_HEADER = ['module', 'menu name', 'action name'];

/** "Menu!A1:M170" or "'Menu Actions'!A1:Z439" -> 1 (first row of the range). */
export function firstRowOf(range) {
  const match = String(range ?? '').match(/!\$?[A-Z]+\$?(\d+)/);
  return match ? Number(match[1]) : 1;
}

/** { index: position in values, cells: lower-cased header names } or null. */
export function findHeader(values, required) {
  const limit = Math.min(values.length, 30);
  for (let index = 0; index < limit; index += 1) {
    const cells = (values[index] ?? []).map(key);
    if (required.every((name) => cells.includes(name))) return { index, cells };
  }
  return null;
}

function readTable(sheet, sheetName, required, columns) {
  if (!sheet) throw new Error(`The sheet has no "${sheetName}" tab. Set "sheets" in config.json if it was renamed.`);
  const values = sheet.values ?? [];
  const header = findHeader(values, required);
  if (!header) {
    throw new Error(`Could not find the header row of "${sheetName}" (looked for: ${required.join(', ')}).`);
  }
  const at = Object.fromEntries(Object.entries(columns).map(([field, name]) => [field, header.cells.indexOf(name)]));
  const firstRow = firstRowOf(sheet.range);
  const records = [];
  for (let index = header.index + 1; index < values.length; index += 1) {
    const cells = values[index] ?? [];
    if (cells.every((cell) => norm(cell) === '')) continue;
    const record = { row: firstRow + index };
    for (const [field, column] of Object.entries(at)) record[field] = column >= 0 ? String(cells[column] ?? '') : '';
    records.push(record);
  }
  return records;
}

export function readModulesSheet(sheet, sheetName = 'Modules') {
  return readTable(sheet, sheetName, MODULES_HEADER, { sl: 'sl', module: 'module name', isNew: 'is new' });
}

export function readSubmodulesSheet(sheet, sheetName = 'Submodules') {
  return readTable(sheet, sheetName, SUBMODULES_HEADER, {
    sl: 'sl',
    module: 'module name',
    submodule: 'submodule name',
    isNew: 'is new'
  });
}

export function readMenuSheet(sheet, sheetName = 'Menu') {
  return readTable(sheet, sheetName, MENU_HEADER, {
    sl: 'sl',
    module: 'module',
    submodule: 'submodule',
    level1: 'level 1',
    level2: 'level 2',
    level3: 'level 3',
    level4: 'level 4',
    name: 'menu name',
    parent: 'parent menu',
    route: 'frontend route',
    depth: 'depth',
    isLeaf: 'is leaf',
    isNew: 'is new'
  });
}

export function readActionsSheet(sheet, sheetName = 'Menu Actions') {
  return readTable(sheet, sheetName, ACTIONS_HEADER, {
    sl: 'sl',
    module: 'module',
    submodule: 'submodule',
    menu: 'menu name',
    action: 'action name',
    apis: 'action api path',
    code: 'component code',
    isNew: 'is new'
  });
}

/** "A/B, C/D\nE/F" -> ["A/B", "C/D", "E/F"]. "-" and "" mean no API. */
export function splitApis(value) {
  return String(value ?? '')
    .split(/[,;\n]+/)
    .map((api) => api.replace(/\s+/g, '').replace(/^\/?api\//i, ''))
    .filter((api) => api && api !== '-');
}

/** Component codes are 4-character text; a code typed as a number shows as 1 or 1.0. */
export function normCode(value) {
  const text = norm(value);
  if (/^\d+(\.0+)?$/.test(text)) return text.split('.')[0].padStart(4, '0');
  return text;
}
