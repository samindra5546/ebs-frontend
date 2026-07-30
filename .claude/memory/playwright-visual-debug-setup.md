# Visual Debugging with Playwright (no sudo, no project Playwright install)

Reusable recipe for getting a *real* rendered screenshot / computed-style dump when reasoning about CSS alone isn't reliable enough — e.g. verifying a layout fix actually holds up, not just that the SCSS reads correctly. Used to catch bugs invisible from source alone (see [[navigation-responsive-architecture]]'s sidebar redesign section — a `!important` Bootstrap utility silently killing a padding fix, and a duplicate CSS rule in a `.mm-active`-scoped block).

## Why not just add Playwright to the project
`npm install playwright` (or `playwright-core`) in the project directory fails — `jodit-react@1.3.39`'s peer dependency range doesn't accept the installed React version, so npm's dependency resolution errors out (`ERESOLVE`) without `--legacy-peer-deps`. Don't add that flag to the real project install — instead install into an **isolated scratch directory** (this session's `/tmp/claude-.../scratchpad/pw`), which has no relation to the project's own `package.json`/lockfile:
```bash
mkdir -p /tmp/.../scratchpad/pw && cd /tmp/.../scratchpad/pw
npm init -y && npm install playwright-core
```

## No sudo/tty → no `playwright install-deps` or `apt-get install`
`sudo apt-get install <chromium-deps>` fails in this environment (`sudo: a terminal is required to authenticate`, no passwordless sudo). Two things make headless Chromium work anyway:
1. **A cached Chromium binary already exists** from a prior Playwright install: `~/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome`. Check for one before assuming a browser needs downloading — `find ~/.cache/ms-playwright -iname chrome` (or `chromium-1228`/similar version-numbered dir).
2. **Missing shared libraries** (`libnspr4.so`, `libnss3.so`, etc. — the chrome binary fails with `error while loading shared libraries`) can be fetched **without root**: `apt-get download` (not `install`) just downloads the `.deb` to the current directory, no privileges needed:
   ```bash
   apt-get download libnspr4 libnss3 libatk1.0-0t64 libatk-bridge2.0-0t64 \
     libcups2t64 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 \
     libxrandr2 libgbm1 libasound2t64 libpango-1.0-0 libcairo2 libatspi2.0-0t64 \
     libxshmfence1
   ```
   Then extract each `.deb` with `dpkg-deb -x <file>.deb extracted/` (also no root needed — this just unpacks the archive to a plain directory, doesn't install anything system-wide). Package names vary by distro/version (Ubuntu 24.04+ uses the `t64` suffix for several of these, e.g. `libasound2t64` not `libasound2` — if a name 404s, drop the version and let `apt-cache search` suggest the current name).
3. Launch pointing `LD_LIBRARY_PATH` at the extracted libs:
   ```bash
   LD_LIBRARY_PATH=/tmp/.../scratchpad/debs/extracted/usr/lib/x86_64-linux-gnu \
     node shot.js
   ```
   And in the script itself, pass the cached binary explicitly:
   ```js
   const browser = await chromium.launch({
     executablePath: '/home/USER/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome',
     args: ['--no-sandbox']
   });
   ```

## Testing an auth-gated component without logging in
This app's `AuthorizedOutlet` redirects to `/login` (`<Navigate to="/login">`) whenever `!userFound`, and separately an axios response interceptor treats certain 401s as session-invalid. Rather than fighting real auth for a one-off visual check:
1. Add a **temporary, no-auth route** directly under `AppOutlet` (sibling to `login` in `App.jsx`'s `appRoutes`), pointing at a throwaway debug page (`src/common/pages/__SidebarDebug.jsx` or similar) that renders just the component under test with hand-built mock data/state — bypassing `AuthorizedOutlet` entirely.
2. **Remove both the route registration and the debug page file when done** — never leave this in a real commit. Confirm with `git diff --stat src/App.jsx` (should be empty) and `git status --short <debug-file>` (should show nothing, since the file was deleted back to non-existence).
3. Even outside `AuthorizedOutlet`, other global providers may still fire background API calls that 401 and trigger a hard redirect/reload. Block them at the network layer instead of fighting the redirect logic:
   ```js
   await page.route('**://10.70.57.91:*/**', (route) =>
     route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
   );
   ```
   (Match this project's actual backend hosts — see `.env`'s `VITE_*_BASE_URL` values — not the Vite dev server's own `localhost:3000`, which must stay unblocked.)
4. **`NavLink to="#"` (used by any menu item with children, real or mocked) still triggers a client-side route change** even with the above precautions — react-router resolves the empty pathname and it ends up navigating to `/`, which re-enters `AuthorizedOutlet` and redirects to `/login` anyway. A capture-phase `event.preventDefault()` listener added via `page.evaluate` does **not** stop this (react-router's own `Link` onClick does its own `preventDefault` + programmatic `navigate()`, independent of the DOM default action). If you need multiple nesting levels expanded at once for a screenshot, **don't click through it** — either:
   - Pass the component's own `expandedMenuId`/`setExpandedMenuId` (or equivalent controlled-state props) directly from the test harness, mounting the same component multiple times at different `level` values to simulate different depths independently, or
   - Hand-write static JSX mirroring the exact classes/structure the real component renders, for a pure CSS-behavior check that doesn't depend on click-driven state at all (fastest, but skips whatever DOM/classes a wrapping library like `react-bootstrap`'s `<Collapse>` injects — see the `.p-0` gotcha in [[navigation-responsive-architecture]], which a hand-written mock completely missed on the first pass).

## Environment traps that produced wrong answers (2026-07-30)

These each cost real debugging time and produced *confidently wrong* readings,
so check them before trusting a measurement:

- **A global provider hard-redirects to `/login` ~1.5s after load**, even on a
  non-auth debug route, and stubbing the backend hosts does NOT stop it. Symptom
  is `Execution context was destroyed` or a testid suddenly reading `GONE`
  mid-run — which looks exactly like a feature failure. Fix: give **each
  scenario its own fresh page** and keep it inside that window (trim
  `waitForTimeout`s, `keyboard.type(..., {delay: 0})`). Guard state reads with
  `if (!page.url().includes('<route>')) return 'NAVIGATED_AWAY'` so it fails
  loudly instead of throwing.
- **`grep` here is ugrep, and `--include=GLOB` silently does nothing.** It warns
  "No such file or directory" and then applies **no filter at all**. Two dead-code
  audits disagreed because of this — one returned nothing, the other counted the
  `.scss` file itself as a "JSX hit" and made every class look *used*. Filter by
  post-processing the filename list instead.
- **`path` is a reserved variable in zsh** (tied to `$PATH`). `path="src/..."`
  destroys PATH for the rest of the script — `wc`, `sed`, `sort` all vanish.
- **The app sets `data-theme-version` on `document.body`, not `<html>`.** Setting
  it on `documentElement` in a static test page gives plausible-but-wrong
  computed styles. Also: `file://` pages can't enumerate `document.styleSheets`
  cssRules (treated cross-origin) — serve over HTTP, or use CDP
  `CSS.getMatchedStylesForNode`, which is the authoritative cascade view and was
  the only thing that gave the right answer when two `getComputedStyle` reads
  disagreed.
- **Playwright treats `aria-disabled="true"` as disabled** and refuses
  `page.click()`. To prove such a control is inert, dispatch `el.click()` via
  `$eval` instead.

## Screenshot + computed-style dump pattern
```js
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await page.goto('http://localhost:3000/__sidebar-debug', { waitUntil: 'networkidle' });
await page.waitForSelector('text=Configuration');
const el = await page.$('.deznav');
await el.screenshot({ path: '/tmp/sidebar.png' });          // crop to just the component
const info = await page.evaluate(() => {
  const node = document.querySelector('.some-target');
  return { rect: node.getBoundingClientRect(), fill: getComputedStyle(node).fill };
});
```
`getBoundingClientRect()` + `getComputedStyle()` inside `page.evaluate` catches things a screenshot alone can miss (e.g. confirming a `<path fill="none">`'s *computed* fill, not just its attribute — the actual mechanism behind the "solid square" bug in [[navigation-responsive-architecture]]).

## Dev server lifecycle
```bash
lsof -ti:3000 -sTCP:LISTEN | xargs -r kill 2>/dev/null   # free the port first
nohup npm run dev > /tmp/.../devserver.log 2>&1 &
disown
timeout 40 bash -c 'until curl -sf http://localhost:3000 >/dev/null; do sleep 1; done'
```
Kill the port listener again when done (`lsof -ti:3000 ... | xargs -r kill`) — `npm run dev`'s own process doesn't reliably die with the backgrounding shell.
