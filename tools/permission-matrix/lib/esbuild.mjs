// esbuild (already installed with Vite) is what reads the code: it follows the
// imports of a page exactly as the app build does, drops what is commented out
// or never used, and resolves the jsconfig aliases (@accounting/..., @/...).

import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { REPO_ROOT } from './config.mjs';

let esbuild;
export function getEsbuild() {
  if (esbuild) return esbuild;
  try {
    esbuild = createRequire(path.join(REPO_ROOT, 'package.json'))('esbuild');
  } catch {
    throw new Error(`esbuild is not installed. Run "npm install" in ${REPO_ROOT} first (it comes with Vite).`);
  }
  return esbuild;
}

/** jsconfig "paths" as [prefix, absolute folder], longest prefix first ("@/" last). */
export async function loadAliases() {
  try {
    const jsconfig = JSON.parse(await readFile(path.join(REPO_ROOT, 'jsconfig.json'), 'utf8'));
    return Object.entries(jsconfig.compilerOptions?.paths ?? {})
      .map(([alias, targets]) => [alias.replace(/\*$/, ''), path.join(REPO_ROOT, targets[0].replace(/\*$/, ''))])
      .sort((a, b) => b[0].length - a[0].length);
  } catch {
    return [];
  }
}

/** Resolves @accounting/..., @/... the way vite.config.mjs does. */
export function aliasPlugin(aliases) {
  return {
    name: 'jsconfig-aliases',
    setup(build) {
      build.onResolve({ filter: /^@/ }, async (args) => {
        if (args.pluginData?.aliased) return undefined;
        const match = aliases.find(([prefix]) => args.path.startsWith(prefix));
        if (!match) return undefined; // a scoped npm package
        const result = await build.resolve(path.join(match[1], args.path.slice(match[0].length)), {
          kind: args.kind,
          resolveDir: args.resolveDir,
          pluginData: { aliased: true }
        });
        if (result.errors.length) return { errors: result.errors };
        return { path: result.path, external: result.external, namespace: result.namespace };
      });
      // Vite-only suffixes (?url, ?raw, ?react) mean nothing here.
      build.onResolve({ filter: /\?/ }, () => ({ path: 'vite-suffix', external: true }));
    }
  };
}

/**
 * For reading pages: resolves aliases like aliasPlugin, and marks every source
 * file side-effect free, so a barrel (index.js re-exporting 13 forms) only
 * brings in the form a page actually imports.
 */
export function analysisPlugin(aliases) {
  return {
    name: 'page-analysis',
    setup(build) {
      build.onResolve({ filter: /\?/ }, () => ({ path: 'vite-suffix', external: true }));
      build.onResolve({ filter: /.*/ }, async (args) => {
        if (args.pluginData?.inner || args.kind === 'entry-point') return undefined;
        const alias = aliases.find(([prefix]) => args.path.startsWith(prefix));
        if (!alias && !args.path.startsWith('.') && !args.path.startsWith('/')) return undefined; // npm package
        const target = alias ? path.join(alias[1], args.path.slice(alias[0].length)) : args.path;
        const result = await build.resolve(target, { kind: args.kind, resolveDir: args.resolveDir, pluginData: { inner: true } });
        if (result.errors.length) return { errors: result.errors };
        return { path: result.path, external: result.external, namespace: result.namespace, sideEffects: false };
      });
    }
  };
}

const EMPTY = ['.css', '.module.css', '.scss', '.module.scss', '.sass', '.less', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.bmp',
  '.woff', '.woff2', '.ttf', '.eot', '.otf', '.mp3', '.mp4', '.webm', '.wav', '.pdf', '.xlsx', '.xls', '.csv', '.md', '.txt', '.html'];

export const LOADERS = {
  '.js': 'jsx',
  '.jsx': 'jsx',
  '.mjs': 'jsx',
  '.json': 'json',
  ...Object.fromEntries(EMPTY.map((ext) => [ext, 'empty']))
};
