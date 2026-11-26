// Whole-app check, straight from the code: every route the app mounts against
// the sheet, plus the menu-tree structure rules (structure.mjs), for every module.
//
// What it changes in the downloaded copy (all of these only ADD permission):
//   green   a route with no menu; a component code the page checks with no action
//           row; an API the page calls that no action of its menu lists
//   yellow  an action row that gets the missing APIs; a route written with the wrong case
// red     a leaf menu whose route no page in the app has (and that menu's actions)
// What it only reports (blue "Check", nothing changed), because a static read of
// the code can miss a call made some other way and a wrong removal breaks a page:
//   an API listed under a menu that its page does not call; a code the page does not check.
//
// Which action a missing API goes under is a guess from its name and HTTP method;
// every such line says how it was decided, so it is easy to move.

import { STANDARD_ACTIONS, apiKey, isAutoAllowed } from './codefacts.mjs';
import {
  NO_ACTIONS, key, norm, normCode, readActionsSheet, readMenuSheet, readModulesSheet, readSubmodulesSheet, splitApis
} from './sheet.mjs';
import { checkStructure, hasChildMenus, menuName, parentNames } from './structure.mjs';

/** Routes that open without a menu entry. */
export const EXEMPT_ROUTES = new Map([
  ['user-profile', 'opens for every signed-in user (UserProvider)'],
  ['system-health', 'opens without a menu entry (systemSetupConfig: requiresMenuPermission false)'],
  ['released-versions', 'opens without a menu entry (UserProvider: MENU_FREE_ROUTES)']
]);

const STANDARD_CODE = { View: '0001', Add: '0002', Update: '0003', Delete: '0004', Download: '0005' };

/** Module of a route file, when none of its other routes are in the sheet yet. */
const FALLBACK_MODULE = [
  [/^src\/accounting\//, 'Accounting'],
  [/^src\/security\//, 'Admin Panel'],
  [/^src\/assetManagement\//, 'Fixed Asset'],
  [/^src\/purchaseInventory\//, 'Purchase & Inventory'],
  [/^src\/requisition\//, 'Requisition Approval'],
  [/^src\/reconciliation\//, 'Reconciliation'],
  [/^src\/revenue\//, 'Revenue']
];

/** Edit distance, for "looks like a typo of". */
function distance(a, b) {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const above = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return prev[b.length];
}
const simple = (text) => key(text).replace(/[^a-z0-9]/g, '');

const humanize = (segment) =>
  segment.split(/[-_]/).filter(Boolean).map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');
const humanizeCode = (name) => name.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2');
const shortFiles = (files) => {
  const list = [...(files ?? [])].map((file) => file.replace(/^src\//, ''));
  return list.length > 2 ? `${list.slice(0, 2).join(', ')} +${list.length - 2} more` : list.join(', ');
};

/** Which standard action an API most likely belongs to, from its name and HTTP method. */
export function guessAction(api, method) {
  const fn = String(api).split('/').filter((part) => part && !part.startsWith('{')).pop()?.toLowerCase() ?? '';
  const upper = method?.toUpperCase();
  if (/export|excel|pdf/.test(fn)) return { action: 'Download', reason: 'name says export' };
  if (method === 'delete') return { action: 'Delete', reason: 'DELETE call' };
  if (/^(delete|remove|bulkdelete)/.test(fn)) return { action: 'Delete', reason: 'name starts with Delete/Remove' };
  if (/^(add|create|insert|register|upload|import|save)/.test(fn)) return { action: 'Add', reason: 'name starts with Add/Create/Save' };
  if (method === 'put') return { action: 'Update', reason: 'PUT call' };
  if (/^(update|edit|modify|change|toggle|approve|reject|cancel|reverse|post|submit|issue|activate|deactivate|assign|map|reorder|reset|restore|mark|send|confirm|close|reopen|lock|unlock|accept|resolve|run|set|move|transfer|calculate|process|execute|prepare|start|stop|generate)/.test(fn)) {
    return { action: 'Update', reason: 'name says it changes a record' };
  }
  if (/(delete|remove)/.test(fn)) return { action: 'Delete', reason: 'name says it deletes' };
  if (/(posting|approv|reject|revers|cancel|confirm|submit|update|toggle)/.test(fn)) return { action: 'Update', reason: 'name says it changes a record' };
  if (method === 'post' && !/^(get|list|search|find|preview|report|summary|check|validate|view|load|fetch)/.test(fn)) {
    return { action: 'Add', reason: 'POST call' };
  }
  return { action: 'View', reason: upper ? `${upper} call that reads` : 'name says it reads' };
}

// Words that say nothing about which action an API belongs to.
const STOP_WORDS = new Set([
  'get', 'all', 'by', 'for', 'and', 'the', 'of', 'list', 'data', 'info', 'detail', 'details', 'with', 'from', 'to', 'id',
  'ids', 'new', 'single', 'bulk', 'voucher', 'transaction', 'wise', 'type', 'api', 'button', 'permission', 'view', 'add',
  'update', 'delete', 'download', 'entry', 'module', 'record', 'item', 'items'
]);
const stem = (word) => word.replace(/(ings|ing|ed|es|s)$/, '');
const words = (text) =>
  String(text)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
    .map(stem)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));

/**
 * A custom action (not View/Add/Update/Delete/Download) whose name shares a word
 * with the API's name. An API that changes data never goes under an action that
 * only reads ("Get Pre Posting Transaction").
 */
function customActionFor(api, candidates, method) {
  const fn = String(api).split('/').filter((part) => part && !part.startsWith('{')).pop() ?? '';
  const apiWords = new Set(words(fn));
  if (!apiWords.size) return null;
  const writes = guessAction(api, method).action !== 'View';
  for (const candidate of candidates) {
    if (writes && /^(get|view|list|show)\b/i.test(candidate.name)) continue;
    const shared = words(candidate.name).find((word) => apiWords.has(word));
    if (shared) return { ...candidate, word: shared };
  }
  return null;
}

/**
 * @param facts      collectCodeFacts() result (segment -> facts)
 * @param snapshot   the download
 */
export function autoCheck({ facts, snapshot, sheetNames, isNew = 'Yes' }) {
  const menuRows = readMenuSheet(snapshot.sheets[sheetNames.menu], sheetNames.menu);
  const actionRows = readActionsSheet(snapshot.sheets[sheetNames.actions], sheetNames.actions);

  const out = { modules: [], submodules: [], menu: [], actions: [] };
  const notes = [];

  // APIs called from shared code on a large share of all pages (the token
  // refresh, the GL search in shared filters): not checked page by page.
  const reach = new Map();
  for (const fact of facts.values()) {
    for (const [api, info] of fact.apis) {
      if (info.autoAllowed) continue;
      const k = apiKey(api);
      if (!reach.has(k)) reach.set(k, { api, count: 0, files: new Set() });
      reach.get(k).count += 1;
      for (const file of info.files) reach.get(k).files.add(file);
    }
  }
  // Every API called anywhere in the app: a listed API that is not one of these may be a typo.
  const everywhere = [...new Set([...reach.values()].map((info) => info.api))];
  const knownKeys = new Set(reach.keys());
  const threshold = Math.max(10, Math.ceil(facts.size * 0.4));
  const shared = new Map([...reach].filter(([, info]) => info.count >= threshold));
  for (const info of shared.values()) {
    notes.push(`${info.api} is called from shared code on ${info.count} of ${facts.size} pages (${shortFiles(info.files)}); not checked page by page.`);
  }

  // Menu rows by route (case-insensitive: the case is checked separately).
  const rowsByRoute = new Map();
  for (const row of menuRows) {
    const route = norm(row.route).toLowerCase();
    if (!route) continue;
    if (!rowsByRoute.has(route)) rowsByRoute.set(route, []);
    rowsByRoute.get(route).push(row);
  }

  // Where a new menu goes: where the route file's other routes already are.
  const placement = new Map();
  for (const [segment, fact] of facts) {
    const row = rowsByRoute.get(segment.toLowerCase())?.[0];
    if (!row) continue;
    for (const routeFile of fact.routeFiles) {
      if (!placement.has(routeFile)) placement.set(routeFile, new Map());
      const tally = placement.get(routeFile);
      const k = `${norm(row.module)}\u0000${norm(row.submodule)}`;
      tally.set(k, (tally.get(k) ?? 0) + 1);
    }
  }
  const placeFor = (fact) => {
    const routeFile = [...fact.routeFiles][0];
    const tally = placement.get(routeFile);
    if (tally?.size) {
      const [best] = [...tally].sort((a, b) => b[1] - a[1])[0];
      const [module, submodule] = best.split('\u0000');
      return { module, submodule };
    }
    const module = FALLBACK_MODULE.find(([pattern]) => pattern.test(routeFile))?.[1] ?? 'Accounting';
    const submodule = menuRows.find((row) => key(row.module) === key(module))?.submodule ?? '';
    return { module, submodule: norm(submodule) };
  };

  // Which menu row(s) serve each route: first by route; then a route with no menu
  // takes the menu NAMED after it (notification-group -> "Notification Group"),
  // even from another route, as long as that route keeps a menu by name. That
  // sorts out routes that slipped a row, instead of adding duplicates.
  const routes = [...facts.keys()].filter((segment) => !EXEMPT_ROUTES.has(segment));
  const assigned = new Map(routes.map((segment) => [segment, [...(rowsByRoute.get(segment.toLowerCase()) ?? [])]]));
  const byName = new Map();
  for (const row of menuRows) {
    const name = simple(menuName(row));
    if (!name) continue;
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push(row);
  }
  const modulesOf = (segment) => {
    const tally = placement.get([...facts.get(segment).routeFiles][0]);
    return tally ? new Set([...tally.keys()].map((k) => key(k.split('\u0000')[0]))) : null;
  };
  const owner = (row) => [...assigned].find(([, rows]) => rows.includes(row))?.[0];
  const namedFor = (segment) => {
    const modules = modulesOf(segment);
    return (byName.get(simple(humanize(segment))) ?? []).filter((row) => !modules || modules.has(key(row.module)));
  };
  for (let pass = 0; pass < 3; pass += 1) {
    let changed = false;
    for (const segment of routes) {
      if (assigned.get(segment).length) continue;
      const named = namedFor(segment);
      if (named.length !== 1) continue;
      const [row] = named;
      const from = owner(row);
      if (from) {
        const replacement = namedFor(from).filter((other) => other !== row && !owner(other));
        if (!replacement.length) continue;
        assigned.set(from, assigned.get(from).filter((other) => other !== row));
      }
      assigned.set(segment, [row]);
      changed = true;
    }
    if (!changed) break;
  }

  const check = (sheet, row, title, details = []) => out[sheet].push({ sheet: sheetNames[sheet], kind: 'check', row, title, details });
  const matchedRows = new Set();
  const appends = new Map(); // action row -> { row, add: [], why: [] }

  for (const [segment, fact] of facts) {
    if (EXEMPT_ROUTES.has(segment)) continue;
    const pages = shortFiles(fact.pages);
    const rows = assigned.get(segment) ?? [];
    let menus;

    if (!rows.length) {
      const { module, submodule } = placeFor(fact);
      const name = humanize(segment);
      const fields = {
        Module: module,
        Submodule: submodule,
        'Level 1': name,
        'Level 2': '',
        'Level 3': '',
        'Level 4': '',
        'Menu Name': name,
        'Parent Menu': 'Root',
        'Frontend Route': segment,
        Depth: 1,
        'Is Leaf': 'Yes',
        'is New': isNew
      };
      out.menu.push({
        sheet: sheetNames.menu,
        kind: 'add',
        title: `Add menu "${name}" (/${segment})`,
        details: [`The page ${pages} has no menu.`, `Put under ${module} › ${submodule} as a top-level menu; move it and rename it if it belongs elsewhere.`],
        fields,
        cells: Object.values(fields),
        place: { kind: 'menu', module, submodule, folder: name }
      });
      menus = [{ module, submodule, name, added: true }];
    } else {
      for (const row of rows) {
        matchedRows.add(row);
        if (norm(row.route) !== segment) {
          const caseOnly = norm(row.route).toLowerCase() === segment;
          out.menu.push({
            sheet: sheetNames.menu,
            kind: 'change',
            row: row.row,
            title: `Fix the route of "${menuName(row)}"`,
            updates: [{ column: 'Frontend Route', from: row.route, to: segment }],
            details: [
              `Frontend Route: "${norm(row.route)}" → "${segment}"`,
              caseOnly
                ? 'The app compares routes exactly, case included.'
                : `The menu is named after /${segment} (${pages}); ${norm(row.route) ? `/${norm(row.route)} belongs to another menu or no page` : 'it had no route'}.`
            ]
          });
        }
        if (key(row.isLeaf) === 'no') check('menu', row.row, `"${menuName(row)}" is not a leaf, but /${segment} is a page`, [`Page: ${pages}. Check Is Leaf.`]);
      }
      for (const row of rows.slice(1)) {
        check('menu', row.row, `/${segment} is also the route of row ${rows[0].row}`, ['The same route is on two menus; keep one unless both are meant.']);
      }
      menus = rows.map((row) => ({ module: norm(row.module), submodule: norm(row.submodule), name: menuName(row), row: row.row }));
    }

    const target = menus[0];
    const ofMenu = (menu) => (row) => key(row.module) === key(menu.module) && key(row.menu) === key(menu.name);
    const acts = actionRows.filter((row) => menus.some((menu) => ofMenu(menu)(row)));
    const targetActs = acts.filter(ofMenu(target));
    const sheetCodes = new Set(acts.map((row) => normCode(row.code)).filter(Boolean));
    const listed = new Set(acts.flatMap((row) => splitApis(row.apis).map(apiKey)));
    const newRows = new Map(); // code -> finding

    const newActionRow = (code, action, why) => {
      const fields = {
        Module: target.module,
        Submodule: target.submodule,
        'Menu Name': target.name,
        'Action Name': action,
        'Action API Path': '-',
        'Component Code': code,
        'is New': isNew
      };
      const finding = {
        sheet: sheetNames.actions,
        kind: 'add',
        title: `Add ${target.name} › ${action}`,
        details: [why],
        fields,
        cells: Object.values(fields),
        place: { kind: 'menu', module: target.module, submodule: target.submodule, menu: target.name, near: [] },
        apis: []
      };
      out.actions.push(finding);
      newRows.set(code, finding);
      return finding;
    };

    for (const [code, info] of fact.codes) {
      if (sheetCodes.has(code)) continue;
      newActionRow(code, STANDARD_ACTIONS[code] ?? humanizeCode(info.name), `The page checks code ${code} (${info.name}) in ${shortFiles(info.files)}.`);
    }

    for (const [api, info] of fact.apis) {
      const k = apiKey(api);
      if (info.autoAllowed || shared.has(k) || listed.has(k)) continue;
      listed.add(k);
      // First a custom action of this menu whose name matches (SingleVoucherPosting -> "Bulk Posting & Reverse Entry").
      const custom = customActionFor(api, [
        ...targetActs.filter((row) => !STANDARD_ACTIONS[normCode(row.code)] && norm(row.action) !== NO_ACTIONS).map((row) => ({ name: norm(row.action), row })),
        ...[...newRows.values()].filter((f) => !STANDARD_ACTIONS[f.fields['Component Code']]).map((f) => ({ name: f.fields['Action Name'], finding: f }))
      ], info.method);
      if (custom) {
        const why = `${api}: under ${custom.name} because both say "${custom.word}"; called in ${shortFiles(info.files)}`;
        if (custom.row) {
          if (!appends.has(custom.row)) appends.set(custom.row, { row: custom.row, add: [], why: [] });
          appends.get(custom.row).add.push(api);
          appends.get(custom.row).why.push(why);
        } else {
          custom.finding.apis.push(api);
          custom.finding.details.push(why);
        }
        continue;
      }
      const { action, reason } = guessAction(api, info.method);
      const code = STANDARD_CODE[action];
      const why = `${api}: under ${action} because ${reason}; called in ${shortFiles(info.files)}`;
      const existing = targetActs.find((row) => normCode(row.code) === code) ?? targetActs.find((row) => key(row.action) === key(action));
      if (existing) {
        if (!appends.has(existing)) appends.set(existing, { row: existing, add: [], why: [] });
        appends.get(existing).add.push(api);
        appends.get(existing).why.push(why);
      } else {
        const finding = newRows.get(code) ?? newActionRow(code, action, `No ${action} action yet for this page's APIs.`);
        finding.apis.push(api);
        finding.details.push(why);
      }
    }

    // Report-only: listed but not called, and codes the page does not check.
    const called = new Set([...fact.apis.keys()].map(apiKey));
    for (const row of acts) {
      const extra = splitApis(row.apis).filter((api) => !called.has(apiKey(api)) && !isAutoAllowed(api) && !shared.has(apiKey(api)));
      if (extra.length) {
        const typos = extra
          .filter((api) => !knownKeys.has(apiKey(api)))
          .map((api) => {
            const near = everywhere.find((called) => distance(apiKey(called), apiKey(api)) <= 2);
            return near ? `${api} looks like a typo of ${near}` : null;
          })
          .filter(Boolean);
        check('actions', row.row, `${norm(row.menu)} › ${norm(row.action)}: APIs its page does not call`, [
          extra.join(', '),
          ...typos,
          'Static check of the code: remove them only if you are sure no page on this route uses them.'
        ]);
      }
      const code = normCode(row.code);
      if (code && code !== '0001' && norm(row.action) !== NO_ACTIONS && !fact.codes.has(code)) {
        check('actions', row.row, `${norm(row.menu)} › ${norm(row.action)}: the page does not check code ${code}`, [`Pages: ${pages}.`]);
      }
    }
  }

  for (const { row, add, why } of appends.values()) {
    const current = splitApis(row.apis);
    const to = [...current, ...add].join(', ');
    out.actions.push({
      sheet: sheetNames.actions,
      kind: 'change',
      row: row.row,
      title: `Add APIs to ${norm(row.menu)} › ${norm(row.action)}`,
      updates: [{ column: 'Action API Path', from: row.apis, to }],
      details: [`Action API Path → ${to}`, `  add: ${add.join(', ')}`, ...why.map((line) => `  ${line}`)]
    });
  }
  for (const finding of out.actions) {
    if (finding.kind !== 'add' || !finding.apis) continue;
    if (finding.apis.length) finding.fields['Action API Path'] = finding.apis.join(', ');
    finding.cells = Object.values(finding.fields);
    delete finding.apis;
  }

  // Leaf menus whose route no page has: delete them and their actions.
  const codeRoutes = new Set([...facts.keys()].map((segment) => segment.toLowerCase()));
  const removedRows = new Set();
  const parents = parentNames(menuRows);
  for (const row of menuRows) {
    if (matchedRows.has(row) || key(row.isLeaf) !== 'yes' || hasChildMenus(row, parents)) continue;
    const route = norm(row.route).toLowerCase();
    if (!route) {
      check('menu', row.row, `"${menuName(row)}" has no Frontend Route`, ['A leaf menu needs the route of its page.']);
      continue;
    }
    if (EXEMPT_ROUTES.has(route)) continue;
    if (codeRoutes.has(route)) {
      // Its route went to the menu named after it (see above): this row lost it.
      check('menu', row.row, `"${menuName(row)}" points at /${norm(row.route)}, which the menu named after it now has`, [
        'Give this menu the route of its own page, or delete it.'
      ]);
      continue;
    }
    removedRows.add(row);
    out.menu.push({
      sheet: sheetNames.menu,
      kind: 'remove',
      row: row.row,
      title: `Remove "${menuName(row)}" (/${norm(row.route)})`,
      details: ['No page in the app has this route.']
    });
    for (const action of actionRows.filter((a) => key(a.module) === key(row.module) && key(a.menu) === key(menuName(row)))) {
      out.actions.push({
        sheet: sheetNames.actions,
        kind: 'remove',
        row: action.row,
        title: `Remove ${norm(action.menu)} › ${norm(action.action) || '(no action name)'}`,
        details: [`Its menu (Menu row ${row.row}) is removed: no page has /${norm(row.route)}.`]
      });
    }
  }

  // The menu tree itself: parents, depth, levels, leaves (rows being deleted are skipped).
  const structure = checkStructure(menuRows, actionRows, sheetNames, removedRows);
  out.menu.push(...structure.menu);
  out.actions.push(...structure.actions);

  // Modules / Submodules tabs: every module and submodule the menus use is listed there.
  const used = new Map();
  const addMenus = out.menu.filter((f) => f.kind === 'add').map((f) => ({ module: f.fields.Module, submodule: f.fields.Submodule }));
  for (const { module, submodule } of [...menuRows.map((r) => ({ module: norm(r.module), submodule: norm(r.submodule) })), ...addMenus]) {
    if (!module) continue;
    if (!used.has(key(module))) used.set(key(module), { module, submodules: new Map() });
    if (submodule) used.get(key(module)).submodules.set(key(submodule), submodule);
  }
  if (snapshot.sheets[sheetNames.modules]) {
    const moduleRows = readModulesSheet(snapshot.sheets[sheetNames.modules], sheetNames.modules);
    const listedModules = new Set(moduleRows.map((r) => key(r.module)));
    for (const row of moduleRows) {
      if (norm(row.module) && !used.has(key(row.module))) {
        check('modules', row.row, `Module "${norm(row.module)}" has no menus`, ['No Menu row uses it. Delete it unless menus are still to come.']);
      }
    }
    for (const { module } of used.values()) {
      if (listedModules.has(key(module))) continue;
      const fields = { 'Module Name': module, 'is New': isNew };
      out.modules.push({ sheet: sheetNames.modules, kind: 'add', title: `Add module "${module}"`, details: ['Its menus use it.'], fields, cells: Object.values(fields), place: { kind: 'module', module } });
    }
  }
  if (snapshot.sheets[sheetNames.submodules]) {
    const submoduleRows = readSubmodulesSheet(snapshot.sheets[sheetNames.submodules], sheetNames.submodules);
    const listedPairs = new Set(submoduleRows.map((r) => `${key(r.module)}|${key(r.submodule)}`));
    for (const row of submoduleRows) {
      if (norm(row.submodule) && !used.get(key(row.module))?.submodules.has(key(row.submodule))) {
        check('submodules', row.row, `Submodule "${norm(row.module)} › ${norm(row.submodule)}" has no menus`, ['No Menu row uses it. Delete it unless menus are still to come.']);
      }
    }
    for (const { module, submodules } of used.values()) {
      for (const submodule of submodules.values()) {
        if (listedPairs.has(`${key(module)}|${key(submodule)}`)) continue;
        const fields = { 'Module Name': module, 'Submodule Name': submodule, 'is New': isNew };
        out.submodules.push({
          sheet: sheetNames.submodules,
          kind: 'add',
          title: `Add submodule "${module} › ${submodule}"`,
          details: ['Its menus use it.'],
          fields,
          cells: Object.values(fields),
          place: { kind: 'submodule', module }
        });
      }
    }
  }

  const order = { change: 0, remove: 1, add: 2, check: 3 };
  const sort = (list) => list.sort((a, b) => order[a.kind] - order[b.kind] || (a.row ?? Infinity) - (b.row ?? Infinity));
  return {
    module: 'Whole app',
    modules: sort(out.modules),
    submodules: sort(out.submodules),
    menu: sort(out.menu),
    actions: sort(out.actions),
    notes,
    sharedApis: [...shared.values()]
  };
}
