// What each route's code actually does, read from an esbuild build of the
// pages: the same import graph as the app build, with tree shaking and code
// splitting, so code that is commented out or never used is not counted.
//
// Per route segment:
//   apis   Map(api path -> { method: 'get'|'post'|'put'|'delete'|null, autoAllowed })
//   codes  Map(component code -> name)   e.g. '0003' -> 'Update', '5555' -> 'TaxPermission'
//
// An API is an endpoint constant (API.X from an endpoints file, with its real
// value, prefixes resolved) or an inline "/api/Controller/Action" string.
// Permission codes come from XComponentCode.Name constants and the
// hasXPermission flags of useAccessPermission.

import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

import { REPO_ROOT } from './config.mjs';
import { LOADERS, analysisPlugin, getEsbuild, loadAliases } from './esbuild.mjs';
import { runSandboxed } from './routes.mjs';

export const STANDARD_ACTIONS = { '0001': 'View', '0002': 'Add', '0003': 'Update', '0004': 'Delete', '0005': 'Download' };
const FLAG_CODES = { View: '0001', Add: '0002', Update: '0003', Delete: '0004', Download: '0005' };

/** The project rule: an API whose function name contains "dropdown" or "download" is allowed for everyone. */
export function isAutoAllowed(apiPath) {
  const name = String(apiPath).split('/').filter((part) => part && !part.startsWith('{')).pop()?.toLowerCase() ?? '';
  return name.includes('dropdown') || name.includes('download');
}

/** "Ctrl/Action/{id}" -> "ctrl/action", for comparing (the backend ignores case). */
export const apiKey = (api) =>
  String(api).replace(/^\/?api\//i, '').split('/').filter((part) => part && !part.startsWith('{')).join('/').toLowerCase();

/** { AccountingComponentCode: { View: '0001', ..., TaxPermission: '5555' }, ... } incl. inherited members. */
export async function loadComponentCodes(file = path.join(REPO_ROOT, 'src/constants/PermissionComponentCode.js')) {
  const text = (await readFile(file, 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const classes = {};
  // Class bodies hold only static fields, so the first } closes the class (an empty {} too).
  for (const m of text.matchAll(/class\s+(\w+)(?:\s+extends\s+(\w+))?\s*\{([^{}]*)\}/g)) {
    const own = {};
    for (const member of m[3].matchAll(/static\s+(\w+)\s*=\s*['"]([^'"]+)['"]/g)) own[member[1]] = member[2];
    classes[m[1]] = { parent: m[2], own };
  }
  const members = (name) => (classes[name] ? { ...(classes[name].parent ? members(classes[name].parent) : {}), ...classes[name].own } : {});
  return Object.fromEntries(Object.keys(classes).map((name) => [name, members(name)]));
}

// ---------------------------------------------------------------- endpoint files, evaluated

const ENDPOINT_FILE = /\/api\/[^/]*\.js$|EndPoints?\.js$|[eE]ndpoints?\.js$/;

async function listFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listFiles(full)));
    else out.push(full);
  }
  return out;
}

/** Map(relative file -> Map(exportName -> Map(key -> 'Ctrl/Action'))) */
async function loadEndpointFiles(aliases) {
  const files = (await listFiles(path.join(REPO_ROOT, 'src'))).filter((file) => ENDPOINT_FILE.test(file));
  const result = new Map();
  for (const file of files) {
    let module;
    try {
      module = await runSandboxed(file, aliases);
    } catch {
      continue;
    }
    const objects = new Map();
    for (const [exportName, value] of Object.entries(module)) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
      const entries = new Map();
      for (const [key, raw] of Object.entries(value)) {
        let text = raw;
        if (typeof raw === 'function') {
          try {
            text = raw(...Array.from({ length: raw.length }, () => '{param}'));
          } catch {
            continue;
          }
        }
        if (typeof text !== 'string') continue;
        const match = text.match(/(?:^|\/)api\/([A-Za-z][\w/{}-]*)/i) ?? text.match(/^([A-Z][\w]*\/[A-Za-z][\w/{}-]*)$/);
        if (match) entries.set(key, match[1].replace(/\/+$/, ''));
      }
      if (entries.size) objects.set(exportName, entries);
    }
    if (objects.size) result.set(path.relative(REPO_ROOT, file), objects);
  }
  return result;
}

// ---------------------------------------------------------------- reading one output chunk

const SKIP_SECTION = /(useAccessPermission|PermissionComponentCode|PermissionWrapper|useComponentCodeCheck)\.(m?jsx?)$/;

const stripComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

function splitSections(text) {
  const sections = [];
  let current = { file: '', lines: [] };
  for (const line of text.split('\n')) {
    const marker = line.match(/^\/\/ ((?:src|tools)\/\S+)$/);
    if (marker) {
      sections.push(current);
      current = { file: marker[1], lines: [] };
    } else current.lines.push(line);
  }
  sections.push(current);
  return sections.map((section) => ({ file: section.file, code: stripComments(section.lines.join('\n')) }));
}

const METHOD_HINTS = [
  [/useLazyGet|useGET|useGet\b|useQuery|useInfiniteQuery|\.get\(|method:\s*["']get/gi, 'get'],
  [/useDelete|useSecurityDelete|\.delete\(|method:\s*["']delete/gi, 'delete'],
  [/usePut|useSecurityUpdate|\.put\(|\.patch\(|method:\s*["'](?:put|patch)/gi, 'put'],
  [/usePost|useSecurityCreate|\.post\(|method:\s*["']post/gi, 'post']
];

/** The HTTP method of the call an API reference sits in: the closest hook / axios call before it. */
function methodNear(code, index) {
  const window = code.slice(Math.max(0, index - 160), index);
  let best = null;
  let bestAt = -1;
  for (const [pattern, method] of METHOD_HINTS) {
    for (const m of window.matchAll(pattern)) {
      if (m.index > bestAt) {
        best = method;
        bestAt = m.index;
      }
    }
  }
  return best;
}

const escapeRe = (text) => text.replace(/[$.*+?^{}()|[\]\\]/g, '\\$&');

const IMPORT_FROM_CHUNK = /import\s*\{([^}]*)\}\s*from\s*["'](\.{1,2}\/[^"']+)["']/g;
const EXPORT_LIST = /export\s*\{([^}]*)\}/g;
const specifiers = (list) =>
  list.split(',').map((part) => part.trim()).filter(Boolean).map((part) => {
    const [left, right] = part.split(/\s+as\s+/);
    return [left.trim(), (right ?? left).trim()];
  });

/**
 * Pass 1: per chunk, which local names hold an endpoints object, and under
 * which names the chunk exports them. esbuild renames symbols per chunk
 * (API -> API2) and between chunks (export { API2 as API5 }).
 */
function endpointBindings(outputs, endpoints) {
  const local = new Map(); // chunk -> Map(name -> entries)
  for (const { key, text } of outputs) {
    const names = new Map();
    for (const section of splitSections(text)) {
      const exports = endpoints.get(section.file);
      if (!exports) continue;
      for (const m of section.code.matchAll(/(?:^|[\s,;(])([A-Za-z_$][\w$]*)\s*=\s*\{/gm)) {
        const base = m[1].replace(/\d+$/, '');
        if (exports.has(base)) names.set(m[1], exports.get(base));
      }
    }
    local.set(key, names);
  }
  const exported = new Map(); // chunk -> Map(exported name -> entries)
  for (const { key, text } of outputs) {
    const names = new Map();
    for (const block of text.matchAll(EXPORT_LIST)) {
      for (const [from, as] of specifiers(block[1])) if (local.get(key).has(from)) names.set(as, local.get(key).get(from));
    }
    exported.set(key, names);
  }
  return { local, exported };
}

/** Pass 2: one output chunk -> { apis, codes, flags }. */
function analyzeChunk({ key, text }, endpoints, bindings, codeClasses) {
  const sections = splitSections(text);
  const apis = new Map();
  const codes = new Map();
  const flags = {};
  const addApi = (api, method, file) => {
    const existing = apis.get(api);
    if (!existing) apis.set(api, { method, autoAllowed: isAutoAllowed(api), files: new Set([file]) });
    else {
      if (!existing.method && method) existing.method = method;
      existing.files.add(file);
    }
  };

  // Endpoints objects this chunk can name: its own, and the ones it imports from other chunks.
  const objects = new Map(bindings.local.get(key));
  for (const block of text.matchAll(IMPORT_FROM_CHUNK)) {
    const from = path.relative(REPO_ROOT, path.resolve(REPO_ROOT, path.dirname(key), block[2]));
    const available = bindings.exported.get(from);
    if (!available) continue;
    for (const [imported, as] of specifiers(block[1])) if (available.has(imported)) objects.set(as, available.get(imported));
  }

  for (const section of sections) {
    if (endpoints.has(section.file) || SKIP_SECTION.test(section.file)) continue;
    const { code } = section;

    for (const [name, entries] of objects) {
      // API.X
      for (const m of code.matchAll(new RegExp(`(?<![\\w$.])${escapeRe(name)}\\.([A-Za-z_$][\\w$]*)`, 'g'))) {
        const api = entries.get(m[1]);
        if (api) addApi(api, methodNear(code, m.index), section.file);
      }
      // const { X, Y: y } = API;  then X / y used on their own
      for (const m of code.matchAll(new RegExp(`\\{([^{}]*)\\}\\s*=\\s*${escapeRe(name)}\\b`, 'g'))) {
        for (const part of m[1].split(',')) {
          const [prop, alias] = part.split(':').map((text) => text.trim().split(/\s*=/)[0].trim());
          const api = entries.get(prop);
          if (!api) continue;
          const local = alias || prop;
          let method = null;
          for (const use of code.slice(m.index + m[0].length).matchAll(new RegExp(`(?<![\\w$.])${escapeRe(local)}(?![\\w$])`, 'g'))) {
            method = methodNear(code, m.index + m[0].length + use.index);
            if (method) break;
          }
          addApi(api, method, section.file);
        }
      }
    }
    for (const m of code.matchAll(/[`'"/}]\/?api\/([A-Za-z]\w*\/[A-Za-z]\w*(?:\/[A-Za-z]\w*)*)/g)) {
      addApi(m[1], methodNear(code, m.index), section.file);
    }
    for (const m of code.matchAll(/\b([A-Z]\w*ComponentCode)\d*\.([A-Za-z_]\w*)/g)) {
      const value = codeClasses[m[1]]?.[m[2]];
      if (!value) continue;
      if (!codes.has(value)) codes.set(value, { name: STANDARD_ACTIONS[value] ?? m[2], files: new Set() });
      codes.get(value).files.add(section.file);
    }
    for (const m of code.matchAll(/\bhas(View|Add|Update|Delete|Download)Permission\b/g)) {
      if (!flags[m[1]]) flags[m[1]] = { count: 0, files: new Set() };
      flags[m[1]].count += 1;
      flags[m[1]].files.add(section.file);
    }
  }
  return { apis, codes, flags };
}

// ---------------------------------------------------------------- all routes

/**
 * @param routes  discoverRoutes() output
 * @returns {Promise<Map<string, { segment, routeFiles: Set<string>, pages: Set<string>, apis: Map, codes: Map }>>}
 */
export async function collectCodeFacts(routes) {
  const esbuild = getEsbuild();
  const aliases = await loadAliases();
  const codeClasses = await loadComponentCodes();
  const endpoints = await loadEndpointFiles(aliases);

  // One build per page: esbuild only tree-shakes a barrel (index.js re-exporting
  // many forms) properly when it has a single entry. Splitting stays on so a
  // lazily loaded part (a modal) is a separate chunk instead of a wrapper that
  // keeps whole modules alive. Every chunk of a page's build belongs to that page.
  const files = [...new Set(routes.flatMap((route) => route.files))];
  const perPage = new Map();
  const buildPage = async (file) => {
    const result = await esbuild.build({
      absWorkingDir: REPO_ROOT,
      entryPoints: [file],
      outdir: path.join(REPO_ROOT, '.perm-bundle'), // nothing is written (write: false)
      outbase: REPO_ROOT,
      resolveExtensions: ['.jsx', '.js', '.mjs', '.json'],
      bundle: true,
      splitting: true,
      write: false,
      format: 'esm',
      platform: 'browser',
      jsx: 'automatic',
      loader: LOADERS,
      packages: 'external',
      treeShaking: true,
      minify: false,
      logLevel: 'silent',
      plugins: [analysisPlugin(aliases)]
    });
    const outputs = result.outputFiles
      .filter((output) => output.path.endsWith('.js'))
      .map((output) => ({ key: path.relative(REPO_ROOT, output.path), text: output.text }));
    const bindings = endpointBindings(outputs, endpoints);
    perPage.set(file, outputs.map((output) => analyzeChunk(output, endpoints, bindings, codeClasses)));
  };
  const queue = [...files];
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length) await buildPage(queue.shift());
  });
  await Promise.all(workers);

  const facts = new Map();
  for (const route of routes) {
    if (!facts.has(route.segment)) {
      facts.set(route.segment, { segment: route.segment, routeFiles: new Set(), pages: new Set(), apis: new Map(), codes: new Map(), flags: {} });
    }
    const fact = facts.get(route.segment);
    fact.routeFiles.add(route.routeFile);
    for (const file of route.files) {
      fact.pages.add(path.relative(REPO_ROOT, file));
      for (const found of perPage.get(file) ?? []) {
        for (const [api, info] of found.apis) {
          const existing = fact.apis.get(api);
          if (!existing) fact.apis.set(api, { ...info, files: new Set(info.files) });
          else {
            if (!existing.method && info.method) existing.method = info.method;
            for (const source of info.files) existing.files.add(source);
          }
        }
        for (const [code, info] of found.codes) {
          if (!fact.codes.has(code)) fact.codes.set(code, { name: info.name, files: new Set() });
          for (const source of info.files) fact.codes.get(code).files.add(source);
        }
        for (const [flag, info] of Object.entries(found.flags)) {
          if (!fact.flags[flag]) fact.flags[flag] = { count: 0, files: new Set() };
          fact.flags[flag].count += info.count;
          for (const source of info.files) fact.flags[flag].files.add(source);
        }
      }
    }
  }
  // A useAccessPermission flag counts once it is used, not just destructured: seen twice or more.
  for (const fact of facts.values()) {
    for (const [flag, info] of Object.entries(fact.flags)) {
      if (info.count >= 2 && !fact.codes.has(FLAG_CODES[flag])) fact.codes.set(FLAG_CODES[flag], { name: flag, files: info.files });
    }
    delete fact.flags;
  }
  return { facts, endpointFiles: [...endpoints.keys()] };
}
