// Structure rules for the menu tree, every module. No hand-written list: each
// Menu row is checked against the rows around it.
//
//   Parent Menu   "Root", or the name of another menu in the same module and submodule
//   Depth         1 for a Root row, else the parent's depth + 1 (at most 4)
//   Level 1-4     the names from the top of the tree down to the row itself
//                 (a folder: Level 1 = its name; a page in it: Level 1 = folder, Level 2 = page)
//   Is Leaf       "No" on a menu that has menus under it
//   Menu Actions  every action row names a menu that exists in its module
//
// Depth, Level and Is Leaf follow from the parents, so they are fixed (yellow).
// A Parent Menu that cannot be found, or a name used twice, is only reported
// (blue): the right parent is the user's call.

import { key, norm } from './sheet.mjs';

const LEVELS = ['Level 1', 'Level 2', 'Level 3', 'Level 4'];
const quote = (value) => (norm(value) === '' ? '(blank)' : `"${norm(value)}"`);

/** The row's name; a blank Menu Name falls back to its own Level column (Level <Depth>, else Level 1). */
export function menuName(row) {
  const depth = Number(norm(row.depth));
  return norm(row.name) || (depth >= 1 && depth <= 4 ? norm(row[`level${depth}`]) : '') || norm(row.level1);
}

/** "module|submodule|name" of every menu that some other menu names as its Parent Menu. */
export function parentNames(menuRows) {
  return new Set(
    menuRows.filter((row) => norm(row.parent) && key(row.parent) !== 'root').map((row) => `${key(row.module)}|${key(row.submodule)}|${key(row.parent)}`)
  );
}
export const hasChildMenus = (row, parents) => parents.has(`${key(row.module)}|${key(row.submodule)}|${key(menuName(row))}`);

/**
 * @param menuRows    readMenuSheet() rows (every module)
 * @param actionRows  readActionsSheet() rows (every module)
 * @param skipRows    Menu rows already marked for deletion
 */
export function checkStructure(menuRows, actionRows, sheetNames, skipRows = new Set()) {
  const menu = [];
  const actions = [];
  const check = (list, sheet, row, title, details) => list.push({ sheet, kind: 'check', row, title, details });

  const rows = menuRows.filter((row) => norm(row.module) && menuName(row));
  const group = (row) => `${key(row.module)}|${key(row.submodule)}`;
  const byGroup = new Map();
  for (const row of rows) {
    if (!byGroup.has(group(row))) byGroup.set(group(row), []);
    byGroup.get(group(row)).push(row);
  }

  // Parent of each row: null = top of the tree, undefined = cannot be found.
  const parentOf = new Map();
  const blankParent = new Set();
  for (const row of rows) {
    if (key(row.parent) === 'root') {
      parentOf.set(row, null);
      continue;
    }
    if (!norm(row.parent)) {
      parentOf.set(row, null);
      blankParent.add(row);
      continue;
    }
    const candidates = byGroup.get(group(row)).filter((other) => other !== row && key(menuName(other)) === key(row.parent));
    if (candidates.length) {
      const folders = candidates.filter((other) => key(other.isLeaf) === 'no');
      parentOf.set(row, folders[0] ?? candidates[0]);
      if ((folders.length || candidates.length) > 1) {
        check(menu, sheetNames.menu, row.row, `Parent Menu "${norm(row.parent)}" of "${norm(row.name)}" is ambiguous`, [
          `${candidates.length} menus in ${norm(row.module)} › ${norm(row.submodule)} are called "${norm(row.parent)}" (rows ${candidates.map((c) => c.row).join(', ')}).`
        ]);
      }
      continue;
    }
    parentOf.set(row, undefined);
    const elsewhere = rows.filter((other) => key(other.module) === key(row.module) && key(menuName(other)) === key(row.parent));
    check(menu, sheetNames.menu, row.row, `Parent Menu "${norm(row.parent)}" of "${norm(row.name)}" is not in its submodule`, [
      elsewhere.length
        ? `"${norm(row.parent)}" is under submodule ${elsewhere.map((o) => `"${norm(o.submodule)}" (row ${o.row})`).join(', ')}, not "${norm(row.submodule)}". Move one of them.`
        : `No menu in ${norm(row.module)} is called "${norm(row.parent)}". Fix the name or set it to Root.`
    ]);
  }

  // The names from the top down to each row: Level 1..4 and Depth come from this.
  const chains = new Map();
  const chainOf = (row, seen = new Set()) => {
    if (chains.has(row)) return chains.get(row);
    if (seen.has(row)) return null; // a loop of parents
    seen.add(row);
    const parent = parentOf.get(row);
    let chain = null;
    if (parent === null) chain = [menuName(row)];
    else if (parent !== undefined) {
      const above = chainOf(parent, seen);
      chain = above ? [...above, menuName(row)] : null;
    }
    chains.set(row, chain);
    return chain;
  };

  const hasChildren = new Set([...parentOf.values()].filter(Boolean));

  for (const row of rows) {
    if (skipRows.has(row)) continue;
    const chain = chainOf(row);
    if (!chain) {
      if (parentOf.get(row) !== undefined) check(menu, sheetNames.menu, row.row, `"${norm(row.name)}" is part of a loop of parents`, ['Its Parent Menu chain comes back to itself.']);
      continue;
    }
    if (chain.length > LEVELS.length) {
      check(menu, sheetNames.menu, row.row, `"${norm(row.name)}" is ${chain.length} levels deep`, [`The sheet has ${LEVELS.length} level columns: ${chain.join(' › ')}.`]);
    }

    const updates = [];
    if (!norm(row.name)) updates.push({ column: 'Menu Name', from: row.name, to: menuName(row) });
    if (blankParent.has(row)) updates.push({ column: 'Parent Menu', from: row.parent, to: 'Root' });
    if (Number(norm(row.depth)) !== chain.length) updates.push({ column: 'Depth', from: row.depth, to: chain.length });
    LEVELS.forEach((column, i) => {
      const want = chain[i] ?? '';
      const have = row[`level${i + 1}`];
      if (norm(have) !== want) updates.push({ column, from: have, to: want });
    });
    if (hasChildren.has(row) && key(row.isLeaf) !== 'no') updates.push({ column: 'Is Leaf', from: row.isLeaf, to: 'No' });

    if (updates.length) {
      menu.push({
        sheet: sheetNames.menu,
        kind: 'change',
        row: row.row,
        title: `Fix where "${menuName(row)}" sits in the menu tree`,
        updates,
        details: [
          ...updates.map((u) => `${u.column}: ${quote(u.from)} → ${quote(u.to)}`),
          `Tree: ${norm(row.module)} › ${norm(row.submodule)} › ${chain.join(' › ')}`
        ]
      });
    }
  }

  // Every action row names a menu of its module.
  const menuNames = new Set(rows.map((row) => `${key(row.module)}|${key(menuName(row))}`));
  for (const action of actionRows) {
    if (!norm(action.module) || !norm(action.menu)) continue;
    if (menuNames.has(`${key(action.module)}|${key(action.menu)}`)) continue;
    const elsewhere = rows.filter((row) => key(menuName(row)) === key(action.menu));
    check(actions, sheetNames.actions, action.row, `"${norm(action.menu)}" is not a menu of ${norm(action.module)}`, [
      `Action "${norm(action.action)}".`,
      elsewhere.length
        ? `"${norm(action.menu)}" is a menu of ${elsewhere.map((row) => `${norm(row.module)} › ${norm(row.submodule)} (Menu row ${row.row})`).join(', ')}: move this row there (Module/Submodule) or delete it.`
        : 'A renamed or removed menu? The Menu Name must match the Menu sheet exactly.'
    ]);
  }

  return { menu, actions };
}
