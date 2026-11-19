// Every route the app mounts, and the page file(s) each one shows.
//
// The route files are run in a sandbox rather than read as text, so a path
// written as a constant (ACCOUNTING_DASHBOARD_PATH), nested "children" routes
// and wrapped elements all come out exactly as React Router sees them. In the
// sandbox every component file (.jsx) and npm package is replaced by a marker
// that only remembers which file it is; plain .js files (route constants) run
// for real.

import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { REPO_ROOT } from './config.mjs';
import { LOADERS, aliasPlugin, getEsbuild, loadAliases } from './esbuild.mjs';

const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/** The route arrays App.jsx actually mounts: `children: XRoutes`, with XRoutes imported. */
export async function mountedRouteFiles(appFile = path.join(REPO_ROOT, 'src/App.jsx')) {
  const code = stripComments(await readFile(appFile, 'utf8'));
  const imports = new Map();
  for (const m of code.matchAll(/import\s+(\w+)\s+from\s+['"]([^'"]+)['"]/g)) imports.set(m[1], m[2]);
  const mounted = [...code.matchAll(/children\s*:\s*(\w+)/g)].map((m) => m[1]).filter((name) => imports.has(name));
  return [...new Set(mounted)].map((name) => ({ name, specifier: imports.get(name) }));
}

// A value that is anything: callable, any property, iterable to nothing.
const ANYTHING = `
function anything(label) {
  const fn = function () { return anything(label); };
  return new Proxy(fn, {
    get(target, key) {
      if (key === Symbol.toPrimitive) return () => '';
      if (key === Symbol.iterator) return function* () {};
      if (key === 'then') return undefined;
      if (key === '__esModule') return false;
      return anything(label + '.' + String(key));
    },
    construct() { return anything(label); }
  });
}`;

const STUBS = {
  'react/jsx-runtime': `const el = (type, props) => ({ __element: true, type, props: props || {} });
    module.exports = { jsx: el, jsxs: el, jsxDEV: el, Fragment: 'Fragment' };`,
  '@loadable/component': `const lazy = (load) => ({ __lazy: load });
    module.exports = Object.assign(lazy, { default: lazy, lazy, __esModule: true });`,
  react: `${ANYTHING}
    const react = anything('react');
    module.exports = new Proxy({}, { get: (_, key) => key === 'lazy' ? (load) => ({ __lazy: load }) : key === '__esModule' ? false : react[key] });`
};

/** Named exports of a source file (enough to stand in for it). */
function exportNames(source) {
  const code = stripComments(source);
  const names = new Set();
  for (const m of code.matchAll(/export\s+(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of code.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const part of m[1].split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (name && /^[A-Za-z_$][\w$]*$/.test(name)) names.add(name);
    }
  }
  return names;
}

function sandboxPlugin(aliases) {
  const alias = aliasPlugin(aliases);
  return {
    name: 'route-sandbox',
    setup(build) {
      build.onResolve({ filter: /.*/ }, async (args) => {
        if (args.pluginData?.inner || args.kind === 'entry-point') return undefined;
        if (STUBS[args.path]) return { path: args.path, namespace: 'stub' };
        if (!args.path.startsWith('.') && !args.path.startsWith('/') && !args.path.startsWith('@/') &&
            !aliases.some(([prefix]) => args.path.startsWith(prefix))) {
          return { path: args.path, namespace: 'package' };
        }
        let resolved;
        if (args.path.startsWith('@')) {
          const match = aliases.find(([prefix]) => args.path.startsWith(prefix));
          resolved = await build.resolve(path.join(match[1], args.path.slice(match[0].length)), { kind: args.kind, resolveDir: args.resolveDir, pluginData: { inner: true } });
        } else {
          resolved = await build.resolve(args.path, { kind: args.kind, resolveDir: args.resolveDir, pluginData: { inner: true } });
        }
        if (resolved.errors.length || !resolved.path) return { path: args.path, namespace: 'package' };
        if (/\.(jsx|tsx)$/.test(resolved.path)) return { path: resolved.path, namespace: 'component' };
        if (!/\.(m?js|json)$/.test(resolved.path)) return { path: resolved.path, namespace: 'package' };
        return { path: resolved.path };
      });
      build.onLoad({ filter: /.*/, namespace: 'stub' }, (args) => ({ contents: STUBS[args.path], loader: 'js' }));
      build.onLoad({ filter: /.*/, namespace: 'package' }, () => ({ contents: `${ANYTHING}\nmodule.exports = anything('package');`, loader: 'js' }));
      // A component file becomes markers under the same export names it really has.
      build.onLoad({ filter: /.*/, namespace: 'component' }, async (args) => {
        const names = exportNames(await readFile(args.path, 'utf8'));
        const marker = (name) => `{ __component: ${JSON.stringify(args.path)}, export: ${JSON.stringify(name)} }`;
        const lines = [`export default ${marker('default')};`];
        for (const name of names) if (name !== 'default') lines.push(`export const ${name} = ${marker(name)};`);
        return { contents: lines.join('\n'), loader: 'js' };
      });
      void alias;
    }
  };
}

/** Component files inside an element (wrappers included). */
function componentsIn(value, out = new Set(), seen = new Set()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return out;
  seen.add(value);
  if (value.__component) {
    out.add(value.__component);
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => componentsIn(item, out, seen));
    return out;
  }
  if (value.__element) {
    componentsIn(value.type, out, seen);
    componentsIn(value.props, out, seen);
    return out;
  }
  for (const item of Object.values(value)) componentsIn(item, out, seen);
  return out;
}

async function resolveLazy(value) {
  if (!value || typeof value !== 'object') return value;
  if (value.__lazy) {
    try {
      const module = await value.__lazy();
      return module?.default ?? module;
    } catch {
      return null;
    }
  }
  if (Array.isArray(value)) return Promise.all(value.map(resolveLazy));
  if (value.__element) return { ...value, type: await resolveLazy(value.type), props: await resolveLazy(value.props) };
  if (value.__component) return value;
  const out = {};
  for (const [key, item] of Object.entries(value)) out[key] = await resolveLazy(item);
  return out;
}

/**
 * @returns {Promise<Array<{ path: string, segment: string, files: string[], routeFile: string }>>}
 *   one entry per route; `segment` is the first part of the path (what menu permission checks)
 */
/** Runs one source file in the sandbox and returns its exports. */
export async function runSandboxed(entry, aliases) {
  const result = await getEsbuild().build({
    entryPoints: [entry],
    resolveExtensions: ['.jsx', '.js', '.mjs', '.json'],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    jsx: 'automatic',
    loader: LOADERS,
    define: { 'import.meta.env': '{}' },
    logLevel: 'silent',
    plugins: [sandboxPlugin(aliases)]
  });
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'perm-sandbox-'));
  try {
    const out = path.join(tmp, 'module.mjs');
    await writeFile(out, result.outputFiles[0].text);
    return await import(pathToFileURL(out).href);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

const resolveSpecifier = (specifier, aliases) => {
  const match = aliases.find(([prefix]) => specifier.startsWith(prefix));
  return match ? path.join(match[1], specifier.slice(match[0].length)) : path.resolve(REPO_ROOT, 'src', specifier);
};

export async function discoverRoutes() {
  const aliases = await loadAliases();
  const routes = [];
  for (const file of await mountedRouteFiles()) {
    const entry = resolveSpecifier(file.specifier, aliases);
    const module = await runSandboxed(entry, aliases);
    const array = Array.isArray(module.default) ? module.default : Object.values(module).find(Array.isArray) ?? [];
    const routeFile = path.relative(REPO_ROOT, entry);

    const walk = async (list, parent) => {
      for (const raw of list) {
        const route = await resolveLazy(raw);
        if (!route || typeof route !== 'object') continue;
        const own = typeof route.path === 'string' ? route.path : '';
        const full = [parent, own].filter(Boolean).join('/').replace(/\/+/g, '/').replace(/^\//, '');
        const pageFiles = [...componentsIn({ element: route.element, Component: route.Component })];
        // A path-less route is a layout (outlet) around its children, not a page.
        if (pageFiles.length && full) routes.push({ path: full, segment: full.split('/')[0], files: pageFiles, routeFile });
        if (Array.isArray(route.children)) await walk(route.children, full);
      }
    };
    await walk(array, '');
  }
  return routes;
}
