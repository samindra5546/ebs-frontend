// What other people changed between two downloads of the sheet: rows added,
// removed or edited in Modules, Submodules, Menu and Menu Actions.

import {
  key, norm, readActionsSheet, readMenuSheet, readModulesSheet, readSubmodulesSheet, splitApis
} from './sheet.mjs';

const quote = (value) => (norm(value) === '' ? '(blank)' : `"${norm(value)}"`);

const MENU_FIELDS = [
  ['submodule', 'Submodule'], ['level1', 'Level 1'], ['level2', 'Level 2'], ['level3', 'Level 3'], ['level4', 'Level 4'],
  ['name', 'Menu Name'], ['parent', 'Parent Menu'], ['route', 'Frontend Route'], ['depth', 'Depth'], ['isLeaf', 'Is Leaf'], ['isNew', 'is New']
];
const ACTION_FIELDS = [
  ['submodule', 'Submodule'], ['menu', 'Menu Name'], ['action', 'Action Name'], ['apis', 'Action API Path'], ['code', 'Component Code'], ['isNew', 'is New']
];

function pairUp(before, after, identity) {
  const group = (rows) => {
    const map = new Map();
    for (const row of rows) {
      const id = identity(row);
      if (!map.has(id)) map.set(id, []);
      map.get(id).push(row);
    }
    return map;
  };
  const a = group(before);
  const b = group(after);
  const pairs = [];
  for (const id of new Set([...a.keys(), ...b.keys()])) {
    const left = a.get(id) ?? [];
    const right = b.get(id) ?? [];
    for (let i = 0; i < Math.max(left.length, right.length); i += 1) pairs.push([left[i], right[i]]);
  }
  return pairs;
}

function diffRows(sheet, before, after, identity, fields, describe) {
  const out = [];
  for (const [old, now] of pairUp(before, after, identity)) {
    if (old && !now) out.push({ sheet, kind: 'removed', module: norm(old.module), row: old.row, title: describe(old), details: [] });
    else if (!old && now) out.push({ sheet, kind: 'added', module: norm(now.module), row: now.row, title: describe(now), details: [] });
    else {
      const details = [];
      for (const [field, label] of fields) {
        const a = field === 'apis' ? splitApis(old[field]).join(', ') : norm(old[field]);
        const b = field === 'apis' ? splitApis(now[field]).join(', ') : norm(now[field]);
        if (a !== b) details.push(`${label}: ${quote(a)} → ${quote(b)}`);
      }
      if (details.length) out.push({ sheet, kind: 'changed', module: norm(now.module), row: now.row, title: describe(now), details });
    }
  }
  return out.sort((x, y) => x.module.localeCompare(y.module) || (x.row ?? 0) - (y.row ?? 0));
}

export function compareSnapshots(previous, latest, sheetNames) {
  const read = (snapshot, reader, name) => {
    try {
      return reader(snapshot.sheets[name], name);
    } catch {
      return [];
    }
  };
  const menuBefore = read(previous, readMenuSheet, sheetNames.menu);
  const menuAfter = read(latest, readMenuSheet, sheetNames.menu);
  const actBefore = read(previous, readActionsSheet, sheetNames.actions);
  const actAfter = read(latest, readActionsSheet, sheetNames.actions);

  const menuId = (row) => `${key(row.module)}|${key(row.route) || `name:${key(row.name)}`}`;
  const actionId = (row) => `${key(row.module)}|${key(row.menu)}|${key(row.action)}`;
  const isNewOnly = [['isNew', 'is New']];

  return {
    modules: diffRows(
      sheetNames.modules,
      read(previous, readModulesSheet, sheetNames.modules),
      read(latest, readModulesSheet, sheetNames.modules),
      (row) => key(row.module),
      isNewOnly,
      (row) => norm(row.module)
    ),
    submodules: diffRows(
      sheetNames.submodules,
      read(previous, readSubmodulesSheet, sheetNames.submodules),
      read(latest, readSubmodulesSheet, sheetNames.submodules),
      (row) => `${key(row.module)}|${key(row.submodule)}`,
      isNewOnly,
      (row) => `${norm(row.module)} › ${norm(row.submodule)}`
    ),
    menu: diffRows(sheetNames.menu, menuBefore, menuAfter, menuId, MENU_FIELDS, (row) => `${norm(row.name)} (${norm(row.route) || 'no route'})`),
    actions: diffRows(sheetNames.actions, actBefore, actAfter, actionId, ACTION_FIELDS, (row) => `${norm(row.menu)} › ${norm(row.action)}`)
  };
}
