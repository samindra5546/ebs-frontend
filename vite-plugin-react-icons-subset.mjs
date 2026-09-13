import fs from 'node:fs';
import { createRequire } from 'node:module';

/**
 * react-icons v4 ships ONE giant ES module per icon set (e.g. `react-icons/si`
 * is a single 4.8 MB file holding 2753 icons). A named import of a single icon
 * still pulls that whole file into the Rollup graph, where its AST dominates
 * build memory: 17.5 MB of source across just 18 modules, ~38% of this app's
 * entire module graph, for 121 icons actually used.
 *
 * This plugin rewrites `import { MdX } from 'react-icons/md'` to a virtual
 * module holding only the requested icon definitions, copied verbatim out of
 * the package source. Anything it cannot subset safely (a namespace import, an
 * unknown icon name) falls back to the real module, so behaviour is unchanged.
 */

const VIRTUAL_PREFIX = '\0react-icons-subset:';

// Matches one icon definition in react-icons v4's generated index.esm.js:
//   export function MdAbc (props) {
//     return GenIcon({...})(props);
//   };
const ICON_DEF_RE =
  /^export function ([A-Za-z0-9_$]+)\s*\(props\)\s*\{\r?\n\s*return GenIcon\(.*?\)\(props\);\r?\n\};$/gms;

// Named-import statements only. Namespace/default/`export ... from` forms are
// deliberately left alone so they resolve to the real package.
const NAMED_IMPORT_RE =
  /import\s*\{([^}]*)\}\s*from\s*(['"])react-icons\/([a-zA-Z0-9]+)\2/g;

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n\r]*/g, '');

/** Parse the specifier list, returning the *imported* (left-hand) names. */
function parseImportedNames(clause) {
  return stripComments(clause)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => part.split(/\s+as\s+/)[0].trim())
    .filter((name) => /^[A-Za-z0-9_$]+$/.test(name));
}

export default function reactIconsSubset() {
  const require = createRequire(import.meta.url);
  /** @type {Map<string, Map<string, string> | null>} set -> (icon name -> source) */
  const setCache = new Map();

  function iconsForSet(set) {
    if (setCache.has(set)) return setCache.get(set);
    let index = null;
    try {
      const file = require.resolve(`react-icons/${set}/index.esm.js`);
      const source = fs.readFileSync(file, 'utf8');
      index = new Map();
      let match;
      ICON_DEF_RE.lastIndex = 0;
      while ((match = ICON_DEF_RE.exec(source)) !== null) index.set(match[1], match[0]);
      if (index.size === 0) index = null; // format changed - fall back to the real module
    } catch {
      index = null; // unknown set - fall back to the real module
    }
    setCache.set(set, index);
    return index;
  }

  return {
    name: 'react-icons-subset',
    enforce: 'pre',

    transform(code, id) {
      if (id.includes('/node_modules/')) return null;
      if (!code.includes('react-icons/')) return null;

      let changed = false;
      const out = code.replace(NAMED_IMPORT_RE, (whole, clause, quote, set) => {
        const icons = iconsForSet(set);
        if (!icons) return whole;
        const names = parseImportedNames(clause);
        if (names.length === 0) return whole;
        changed = true;
        const query = encodeURIComponent(names.join(','));
        return whole.replace(
          `${quote}react-icons/${set}${quote}`,
          `${quote}${VIRTUAL_PREFIX}${set}?icons=${query}${quote}`
        );
      });

      return changed ? { code: out, map: null } : null;
    },

    resolveId(source) {
      return source.startsWith(VIRTUAL_PREFIX) ? source : null;
    },

    load(id) {
      if (!id.startsWith(VIRTUAL_PREFIX)) return null;

      const [set, query] = id.slice(VIRTUAL_PREFIX.length).split('?icons=');
      const names = decodeURIComponent(query || '').split(',').filter(Boolean);
      const icons = iconsForSet(set);

      const defs = [];
      const fallback = [];
      for (const name of names) {
        const def = icons?.get(name);
        if (def) defs.push(def);
        else fallback.push(name); // unknown icon - re-export from the real module
      }

      const parts = [];
      if (defs.length) {
        parts.push(`import { GenIcon } from 'react-icons/lib';`, ...defs);
      }
      if (fallback.length) {
        parts.push(`export { ${fallback.join(', ')} } from 'react-icons/${set}';`);
      }
      return parts.join('\n') + '\n';
    }
  };
}
