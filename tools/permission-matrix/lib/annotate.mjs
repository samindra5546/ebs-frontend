// Builds the downloaded sheet as an .xlsx with the fixes already made:
//   yellow row  - changed in place; the cells that changed are bold on bright yellow
//   green row   - new row, placed next to the rows it belongs with
//   red row     - delete this row from the Google Sheet (left as it is here)
// A "To do" tab goes first: the colour legend and one line per change.

import {
  ACTIONS_HEADER, MENU_HEADER, MODULES_HEADER, SUBMODULES_HEADER, findHeader, firstRowOf, key, norm
} from './sheet.mjs';
import { buildWorkbook } from './xlsx.mjs';

const MARK_STYLE = { update: 'yellow', add: 'green', remove: 'red' };
const TODO_WORD = { change: 'Change', add: 'Add', remove: 'Delete', check: 'Check' };
const TODO_STYLE = { change: 'yellow', add: 'green', remove: 'red', check: 'check' };

/** Every row of a downloaded tab, numbered as in the Google Sheet. */
function workingRows(sheet) {
  const first = firstRowOf(sheet?.range);
  const blanks = Array.from({ length: first - 1 }, (_, i) => ({ cells: [], source: i + 1 }));
  const rows = (sheet?.values ?? []).map((cells, i) => ({ cells: cells.map((v) => v ?? ''), source: first + i }));
  return [...blanks, ...rows].map((row) => ({ ...row, mark: null, strong: new Set(), findings: [] }));
}

const lastIndex = (rows, test, from) => {
  for (let i = rows.length - 1; i >= from; i -= 1) if (test(rows[i])) return i;
  return -1;
};
const firstIndex = (rows, test, from) => {
  for (let i = from; i < rows.length; i += 1) if (test(rows[i])) return i;
  return -1;
};

const endOfData = (rows) => lastIndex(rows, (row) => row.cells.some((cell) => norm(cell) !== ''), 0) + 1;

/** Where a new row goes: next to its folder / page, else its submodule, else its module, else the end. */
function insertAt(rows, place, get, dataStart, sheetKind) {
  if (sheetKind === 'modules') return endOfData(rows);
  if (sheetKind === 'submodules') {
    const last = lastIndex(rows, (row) => key(get(row, 'Module Name')) === key(place.module), dataStart);
    return last >= 0 ? last + 1 : endOfData(rows);
  }

  const inModule = (row) => key(get(row, 'Module')) === key(place.module);
  const inSubmodule = (row) => inModule(row) && key(get(row, 'Submodule')) === key(place.submodule);

  if (sheetKind === 'menu') {
    const inFolder = (row) => inSubmodule(row) && key(get(row, 'Level 1')) === key(place.folder);
    if (place.kind === 'folder') {
      const first = firstIndex(rows, inFolder, dataStart); // pages already moved into this folder
      if (first >= 0) return first;
    } else {
      const last = lastIndex(rows, inFolder, dataStart);
      if (last >= 0) return last + 1;
    }
  } else {
    const isMenu = (names) => (row) => inModule(row) && names.some((name) => key(get(row, 'Menu Name')) === key(name));
    if (place.kind === 'folder') {
      const first = firstIndex(rows, isMenu(place.near ?? []), dataStart); // before its pages' actions
      if (first >= 0) return first;
    } else {
      const own = lastIndex(rows, isMenu([place.menu]), dataStart);
      if (own >= 0) return own + 1;
      const sibling = lastIndex(rows, isMenu(place.near ?? []), dataStart);
      if (sibling >= 0) return sibling + 1;
    }
  }
  for (const test of [inSubmodule, inModule]) {
    const last = lastIndex(rows, test, dataStart);
    if (last >= 0) return last + 1;
  }
  return endOfData(rows);
}

/** Applies one tab's findings to its rows. Returns the rows, header info and the findings placed. */
function annotateTab(sheet, required, findings, sheetKind) {
  const rows = workingRows(sheet);
  const header = findHeader(rows.map((row) => row.cells), required);
  if (!header) return { rows, header: null };

  const col = (name) => header.cells.indexOf(key(name));
  const get = (row, name) => {
    const c = col(name);
    return c >= 0 ? row.cells[c] ?? '' : '';
  };
  const bySource = new Map(rows.map((row) => [row.source, row]));

  for (const finding of findings) {
    if (finding.kind === 'add') continue;
    const row = bySource.get(finding.row);
    if (!row) continue;
    row.findings.push(finding);
    if (finding.kind === 'check') continue; // listed in To do only; the row stays as it is
    if (finding.kind === 'remove') {
      row.mark = 'remove';
      continue;
    }
    row.mark = row.mark ?? 'update';
    for (const update of finding.updates ?? []) {
      const c = col(update.column);
      if (c < 0) continue;
      while (row.cells.length <= c) row.cells.push('');
      row.cells[c] = update.to;
      row.strong.add(c);
    }
  }

  for (const finding of findings.filter((f) => f.kind === 'add')) {
    const cells = header.cells.map((name) => {
      const field = Object.keys(finding.fields).find((field) => key(field) === name);
      return field === undefined ? '' : finding.fields[field];
    });
    const at = insertAt(rows, finding.place, get, header.index + 1, sheetKind);
    rows.splice(at, 0, { cells, source: null, mark: 'add', strong: new Set(), findings: [finding] });
  }

  return { rows, header };
}

/** Widths from the header row down (a long title above the header would widen column A). */
function columnWidths(rows, textColumns = new Set(), from = 0) {
  const widths = [];
  for (const row of rows.slice(from)) {
    row.forEach((cell, c) => {
      const length = Math.max(...String(cell?.v ?? '').split('\n').map((line) => line.length));
      widths[c] = Math.max(widths[c] ?? 4, length);
    });
  }
  return widths.map((w, c) => Math.min(textColumns.has(c) ? 90 : 60, Math.max(6, w + 2)));
}

/** A tab's rows as workbook cells, with its header bold and the marked rows coloured. */
function tabCells(rows, header) {
  // "0001" stays text on its own (leading zero); see NUMBER in xlsx.mjs.
  const width = Math.max(header?.cells.length ?? 0, ...rows.map((row) => row.cells.length));
  return rows.map((row, r) => {
    if (header && r === header.index) return row.cells.map((v) => ({ v, s: 'header' }));
    const fill = MARK_STYLE[row.mark];
    const count = fill ? width : row.cells.length;
    return Array.from({ length: count }, (_, c) => ({
      v: row.cells[c] ?? '',
      s: fill ? (row.strong.has(c) ? 'yellowStrong' : fill) : undefined
    }));
  });
}

function todoTab({ placed, snapshot, changes, notes, source }) {
  const rows = [
    [{ v: 'What to copy into the Google Sheet', s: 'title' }],
    [{ v: '', s: 'yellow' }, { v: 'Yellow row: change this row in the Google Sheet. The cells to change are bold, on bright yellow.' }],
    [{ v: '', s: 'green' }, { v: 'Green row: a new row. Add it to the Google Sheet.' }],
    [{ v: '', s: 'red' }, { v: 'Red row: delete this row from the Google Sheet.' }],
    [{ v: '', s: 'check' }, { v: 'Check (To do list only, nothing changed): worth a look, but the code alone cannot prove it is wrong.' }],
    [
      {
        v: `Downloaded ${new Date(snapshot.pulledAt ?? Date.now()).toLocaleString()} from "${snapshot.title || 'the sheet'}"${
          snapshot.lastModifiedBy ? `, last edited by ${snapshot.lastModifiedBy}` : ''
        }. Compared with the code on ${source}.`,
        s: 'note'
      }
    ],
    [],
    ['Sheet', 'Row in this file', 'Row in Google Sheet', 'To do', 'What', 'Details'].map((v) => ({ v, s: 'header' }))
  ];
  const freezeRows = rows.length;

  if (!placed.length) rows.push([{ v: 'Nothing to change: the sheet matches the code.', s: 'note' }]);
  for (const item of placed) {
    rows.push([
      { v: item.sheet },
      { v: item.fileRow },
      { v: item.finding.row ?? (item.finding.kind === 'add' ? 'new' : '') },
      { v: TODO_WORD[item.finding.kind], s: TODO_STYLE[item.finding.kind] },
      { v: item.finding.title },
      { v: (item.finding.details ?? []).map((line) => line.trim()).join('\n'), s: 'wrap' }
    ]);
  }

  const section = (title, list, words) => {
    if (!list.length) return;
    rows.push([], [{ v: title, s: 'title' }], ['Sheet', '', 'Row in Google Sheet', 'Change', 'What', 'Details'].map((v) => ({ v, s: 'header' })));
    for (const item of list) {
      rows.push([
        { v: item.sheet ?? '' },
        { v: '' },
        { v: item.row ?? '' },
        { v: words[item.kind] ?? item.kind },
        { v: item.title },
        { v: (item.details ?? []).map((line) => line.trim()).join('\n'), s: 'wrap' }
      ]);
    }
  };
  section('Edited by others since your previous download', changes ?? [], { added: 'Added', removed: 'Deleted', changed: 'Edited' });
  section('Notes', (notes ?? []).map((title) => ({ kind: 'info', title })), { info: 'Info' });

  return { name: 'To do', rows, widths: [16, 12, 14, 9, 55, 90], freezeRows };
}

/**
 * @param snapshot     the download (all tabs)
 * @param results      compareModule() results
 * @param sheetNames   { modules, submodules, menu, actions }
 * @param extra        { changes: [], notes: [], source: 'branch @ commit' }
 * @returns {{ buffer: Buffer, counts: { change: number, add: number, remove: number } }}
 */
export function buildAnnotatedWorkbook(snapshot, results, sheetNames, extra = {}) {
  const tabs = {
    [sheetNames.modules]: { required: MODULES_HEADER, kind: 'modules', findings: results.flatMap((r) => r.modules) },
    [sheetNames.submodules]: { required: SUBMODULES_HEADER, kind: 'submodules', findings: results.flatMap((r) => r.submodules) },
    [sheetNames.menu]: { required: MENU_HEADER, kind: 'menu', findings: results.flatMap((r) => r.menu) },
    [sheetNames.actions]: { required: ACTIONS_HEADER, kind: 'actions', findings: results.flatMap((r) => r.actions) }
  };

  const placed = [];
  const sheets = Object.entries(snapshot.sheets).map(([name, sheet]) => {
    const tab = tabs[name];
    if (!tab) {
      const rows = workingRows(sheet);
      const cells = tabCells(rows, null);
      return { name, rows: cells, widths: columnWidths(cells), hidden: Boolean(sheet.hidden) };
    }
    const { rows, header } = annotateTab(sheet, tab.required, tab.findings, tab.kind);
    rows.forEach((row, index) => {
      for (const finding of row.findings ?? []) placed.push({ sheet: name, fileRow: index + 1, finding });
    });
    const cells = tabCells(rows, header);
    const apiColumn = header ? header.cells.indexOf('action api path') : -1;
    return {
      name,
      rows: cells,
      widths: columnWidths(cells, new Set(apiColumn >= 0 ? [apiColumn] : []), header ? header.index : 0),
      freezeRows: header ? header.index + 1 : 0,
      hidden: Boolean(sheet.hidden),
      tabColor: tab.findings.length ? 'FFFFC000' : undefined
    };
  });

  const order = Object.keys(tabs);
  placed.sort((a, b) => order.indexOf(a.sheet) - order.indexOf(b.sheet) || a.fileRow - b.fileRow);

  const todo = todoTab({ placed, snapshot, ...extra });
  const counts = { change: 0, add: 0, remove: 0, check: 0 };
  for (const item of placed) counts[item.finding.kind] += 1;

  return { buffer: buildWorkbook([todo, ...sheets]), counts };
}
