# USB Accounting Frontend

Multi-module ERP front end (accounting, asset management, purchase & inventory,
requisition, reconciliation, admin panel, security) built with React 19 + Vite.
One codebase is deployed for many **concerns** (tenants) — `usb-air`,
`firsttrip`, `vibrant`, `cartup`, … — from per-concern deployment branches.

- **Repository:** <https://vcs.technonext.com/TechnoNext/common/usb-accounting/usb-accounting-frontend>
- **Wiki:** <https://vcs.technonext.com/TechnoNext/common/usb-accounting/usb-accounting-frontend/-/wikis/home>
- **Further docs:** [`docs/README.md`](docs/README.md) — route map, API endpoint
  inventory, React 19 upgrade notes, theme notes.
- **Conventions for code style, theming and module internals:**
  [`CLAUDE.md`](CLAUDE.md) — it is the deepest reference in the repo and applies
  to humans as much as to tooling.

---

## Table of contents

1. [Tech stack](#tech-stack)
2. [Getting started](#getting-started)
3. [Environment configuration](#environment-configuration)
4. [Everyday commands](#everyday-commands)
5. [Project structure](#project-structure)
6. [Import conventions](#import-conventions)
7. [Adding a lazy-loaded route](#adding-a-lazy-loaded-route)
8. [Branching model](#branching-model)
9. [Commit message convention](#commit-message-convention)
10. [Merge requests](#merge-requests)
11. [Hotfixes and cherry-picks](#hotfixes-and-cherry-picks)
12. [Releases, tags and release notes](#releases-tags-and-release-notes)
13. [CI/CD](#cicd)
14. [End-to-end tests (Playwright)](#end-to-end-tests-playwright)
15. [Code quality](#code-quality)
16. [Recommended practices not yet adopted](#recommended-practices-not-yet-adopted)
17. [Troubleshooting](#troubleshooting)

---

## Tech stack

| Area | Choice |
|---|---|
| Framework | React 19, Vite 5 |
| Routing | React Router v6 (`createBrowserRouter`), code-split with `@loadable/component` |
| Server state | TanStack React Query v4 — **one query client per module**, isolated in that module's outlet |
| Forms | React Hook Form + Yup (`@hookform/resolvers`) |
| UI | React Bootstrap + RSuite, SCSS (SMACSS layout in `src/scss/`) |
| Tables | TanStack Table v8 (`DataTable`), plus the in-house `CommonTable` |
| HTTP | Axios — **one instance per backend service** |
| Build output | `build/`, served by nginx in the Docker image |

---

## Getting started

### Prerequisites

- **Node.js 24.x** — the Docker build image is `node:24.21-alpine`. The repo
  pins no `engines` field or `.nvmrc`, so match the Dockerfile to avoid
  "works locally, fails in CI" surprises.
- **Yarn** — `yarn.lock` is what the Docker build installs from
  (`yarn install --frozen-lockfile`).

> `package-lock.json` is also tracked. Both lockfiles are currently maintained
> together; if you add, remove or bump a dependency, **refresh both in the same
> commit** so they cannot drift.

### First run

```bash
git clone https://vcs.technonext.com/TechnoNext/common/usb-accounting/usb-accounting-frontend.git
cd usb-accounting-frontend

yarn install          # or: npm install

cp .env.example .env  # then fill it in — see below
yarn dev              # http://localhost:3000, opens automatically
```

---

## Environment configuration

### Where the values come from

1. **Copy the template:** [`.env.example`](.env.example) lists every variable
   the app reads, grouped by purpose, with a comment saying which file consumes
   each one. It is the authoritative list of *keys*.
2. **Get the values:** the working dev/stage values live in the repo wiki —
   **[Sample Env](https://vcs.technonext.com/TechnoNext/common/usb-accounting/usb-accounting-frontend/-/wikis/Sample-Env)**.
   Copy that page's contents into your local `.env`.
3. `.env` is gitignored (`*.env`). **Never commit it**, and never paste real
   keys into an issue, MR description or chat.

If the wiki page and `.env.example` disagree, treat `.env.example` as the
correct key list and update the wiki — or open an MR adding the missing key to
`.env.example`.

### How resolution works

Every variable must be prefixed `VITE_` to be exposed by Vite. Service URLs
resolve as:

```
import.meta.env.VITE_<SERVICE>_BASE_URL   ??   committed fallback in src/constants/prodVariables.js
```

— wired through [`src/constants/envVariables.js`](src/constants/envVariables.js)
→ [`src/constants/ServerEndpoints.js`](src/constants/ServerEndpoints.js). This
means **a fresh checkout with no `.env` still boots**, running against the
committed endpoints. Anything you set in `.env` takes priority.

### ⚠️ These are compile-time, not runtime

`import.meta.env.VITE_*` values are **inlined into the bundle during
`yarn build`**. Consequences:

- The correct `.env` must exist in the build context **before** `docker build`
  or `yarn build` runs.
- Setting env vars on an already-built container has **no effect whatsoever**.
- Changing `.env` requires a dev-server restart; Vite does not hot-reload it.

### Adding a new environment variable

1. Add `VITE_MY_THING` to `.env.example` under the right section, with a comment
   naming the file that consumes it.
2. Export it from `src/constants/envVariables.js`.
3. If it is a service URL, add the `PROD_` fallback in `prodVariables.js` and
   the `??` pairing in `ServerEndpoints.js`.
4. Add it to the wiki's Sample Env page and to the CI/CD variables for every
   deployment branch that needs it.
5. Mention it in the MR description — other developers must update their local
   `.env` or their build will silently fall back.

---

## Everyday commands

```bash
yarn dev            # dev server on :3000 (--host, so reachable on your LAN IP)
yarn build          # production build -> build/  (heap capped at 2048 MB)
yarn preview        # serve the built output on :3100
yarn lint           # eslint over .js/.jsx
yarn format         # prettier over src/**/*.{js,jsx,scss}
yarn docker-build   # docker compose up -d --build  -> host port 4500
yarn e2e            # Playwright end-to-end suite (see "End-to-end tests")
yarn e2e:setup      # one-time browser setup for machines without sudo
yarn e2e:headed     # ...with a visible browser
yarn e2e:ui         # Playwright's interactive UI mode
yarn e2e:report     # open the last HTML report
```

**Run `yarn lint` before every push.** This project has no TypeScript and no
unit tests (only an end-to-end suite), so ESLint's `no-undef` is frequently the *only* thing standing
between you and a runtime `ReferenceError` — a `vite build` will happily
succeed on JSX that references an undefined variable. This has bitten the repo
before (see [`CLAUDE.md`](CLAUDE.md) § import hazards). **A green build is not
sufficient verification.**

---

## Project structure

```
src/
├── App.jsx                 # route tree: outlets + per-module route arrays
├── accounting/             # accounting module (largest; GL, vouchers, reports)
├── assetManagement/        # fixed assets
├── purchaseInventory/      # purchase & inventory
├── requisition/            # requisitions & approvals
├── reconciliation/         # OTA / supplier statement reconciliation
├── revenue/                # revenue module (own API on port 4004)
├── adminPanel/             # admin panel
├── security/               # users, roles, menus, permissions
├── common/                 # shared components (NavigationPanels, Error pages, Home)
├── outlets/                # one outlet per module: Suspense + its QueryClient
├── context/                # global providers (MenuProvider, ThemeContext, UserProvider)
├── constants/              # env vars, server endpoints, permission component codes
├── flight/                 # shared layouts & toasters inherited from the flight app
├── utilities/              # helpers (routerUtils, firebaseFcm, …)
├── shared/                 # misc shared utilities
└── scss/                   # global SCSS (abstracts / base / layout / components)
```

Each feature module owns its own `api/` endpoints, `hooks/` (CRUD wrappers),
`Utils/` (axios instance + query client) and `pages/` — and talks to its own
backend base URL. **Do not route one module's data through another module's
axios instance.** The sanctioned exceptions (cross-module Chart-of-Account
lookups from the asset module) are documented in `CLAUDE.md`.

---

## Import conventions

Two rules, both enforced by convention rather than tooling — **whenever you open
a file for any reason, bring its import block into line as part of that same
edit.** Do not run a separate repo-wide sweep; per-file keeps diffs reviewable.

**1. Use module aliases for anything crossing a module boundary.** Declared
identically in [`jsconfig.json`](jsconfig.json) (editor) and
[`vite.config.mjs`](vite.config.mjs) (build) — **update both together, or the
editor and the bundler disagree**:

| Alias | Resolves to |
|---|---|
| `@accounting/*` | `src/accounting/*` |
| `@assetManagement/*` | `src/assetManagement/*` |
| `@purchaseInventory/*` | `src/purchaseInventory/*` |
| `@requisition/*` | `src/requisition/*` |
| `@reconciliation/*` | `src/reconciliation/*` |
| `@revenue/*` | `src/revenue/*` |
| `@images/*` | `src/images/*` |
| `@/*` | `src/*` (catch-all: `@/common`, `@/context`, `@/constants`, …) |

`@` is declared **last** in `vite.config.mjs` on purpose — Vite matches prefixes
in declaration order, and a bare `@` above the others would swallow every module
alias. Keep it last.

Short relative paths stay relative: `./Foo`, `../Helpers365/x`. An alias is for
crossing a boundary, not for a file's own neighbours.

**2. Group and order the block** — one blank line between groups, each with its
exact comment header, alphabetical within a group (`react` first in the
third-party group), omitting any empty group:

```js
// --- third-party packages ---
import React, { useState } from 'react';
import { Button } from 'react-bootstrap';

// --- @accounting module ---        <- named after the CURRENT file's own module
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';

// --- other modules ---             <- @/… , other @module aliases, CSS side-effects
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import '@/index.css';

// --- local ---                     <- short relative imports only
import FormActions from './components/FormActions';
```

Full spec, edge cases and the known outlier files: [`CLAUDE.md`](CLAUDE.md).

> **After reordering any import block, run `yarn lint`.** Rewriting a block
> wholesale has silently dropped a CSS-module import here before, and the build
> still passed.

---

## Adding a lazy-loaded route

Every page in this app is code-split. The pattern is the same in all seven
module route files.

### 1. Build the page component

Put it under the module's `pages/` directory, e.g.
`src/reconciliation/pages/RunHistory/RunHistory.jsx`. It must be a
**default export** — that is what the dynamic `import()` resolves to.

### 2. Register it in the module's route array

Open the module's `*Routes.jsx` (`src/<module>/<Module>Routes.jsx`) and add a
lazy handle plus a route entry:

```jsx
// --- third-party packages ---
import { lazy } from '@loadable/component';

const RunHistory = lazy(() => import('./pages/RunHistory/RunHistory'));
const RunDetails = lazy(() => import('./pages/RunHistory/RunDetails'));

const ReconciliationRoutes = [
  {
    path: 'run-history',
    element: <RunHistory />
  },
  {
    // Nested under the list rather than a bare `:id/details` — as a top-level
    // path that would match almost anything and shadow other routes.
    path: 'run-history/:id/details',
    element: <RunDetails />
  }
];

export default ReconciliationRoutes;
```

Rules that matter here:

- **`lazy` comes from `@loadable/component`, not `React.lazy`.** Keep it
  consistent; the two are not interchangeable in this setup.
- **Do not wrap the route in its own `<Suspense>`.** The module's outlet
  (`src/outlets/<Module>Outlet.jsx`) already provides
  `<Suspense fallback={<CustomLoading />}>` around the whole module, plus that
  module's `QueryClientProvider`.
- **Paths are top-level — there is no per-module URL prefix.** Every module's
  routes are mounted at `path: ''` in `App.jsx`, so `run-history` really is
  `/run-history`. Namespace your own paths (`asset-group/create`, not
  `create`) to avoid collisions with the other ~224 routes.
- **Never use a bare dynamic segment at the top level** (`:id/details`). Nest it
  under its list route.
- One route object per screen; use `create` / `update` / `details` suffixes as
  the existing modules do. Row data is usually passed through router `state`
  rather than the URL — follow the module you are in.

### 3. Mount a brand-new module (only when adding a module)

For an entirely new module, also:

1. Create `src/<module>/Utils/<module>QueryClient.js` and its axios instance.
2. Create `src/outlets/<Module>Outlet.jsx` — `Suspense` + `QueryClientProvider`.
3. Register both in [`src/App.jsx`](src/App.jsx) under `AuthorizedOutlet`:

```jsx
{
  path: '',
  element: <ReconciliationOutlet />,
  children: ReconciliationRoutes
}
```

4. Add the module's alias to **both** `jsconfig.json` and `vite.config.mjs`.
5. Add its base URL to `envVariables.js`, `ServerEndpoints.js`,
   `prodVariables.js`, `.env.example` and the wiki.

### 4. Make the route reachable and permitted

The sidebar is **backend-driven** — it is not built from this route array.
A new page does not appear until someone creates a matching menu entry:

- The menu entry's **`frontendRoute` must equal your route `path`** exactly.
- Menus are managed under Security → Menu / Menu Action / Role-wise Menu.
- Permissions come from that menu's `componentCodes`, read via
  `useAccessPermission()` in
  [`src/accounting/hooks/useAccessPermission.js`](src/accounting/hooks/useAccessPermission.js).

> **Permissions resolve on the FIRST URL segment only**
> (`pathname.split('/').find(Boolean)`). So `/asset-group` and
> `/asset-group/create` share one menu entry and one permission set — you cannot
> give "create" a different permission by giving it a different sub-path.

While a menu has **no** `componentCodes` assigned, all CRUD permissions fall
back to `true` (a deliberate deployment-transition allowance).
`TaxPermission` is the one carve-out and denies by default.

### 5. Verify

Run `yarn dev` and check the console. In non-production builds,
[`buildBrowserRouter`](src/utilities/routerUtils.js) walks the whole tree and
**logs an error for every duplicate route path** — a free collision check across
all modules. Then confirm your chunk is actually split (the page should appear
as its own file in the Network tab on first visit).

---

## Branching model

Work flows in exactly one direction. **Nothing is ever merged straight into
UAT or production.**

```
  feature branch (yours)
        │  MR
        ▼
  module branch            e.g. asset-management, purchase-inventory
        │  MR
        ▼
  deployment-dev           ← EVERYTHING lands here first, no exceptions
        │  MR
        ▼
  deployment-stage         ← the only gateway to UAT and prod
        │  MR / cherry-pick
        ▼
  deployment-UAT  +  deployment-uat/<concern>
        │  MR / cherry-pick
        ▼
  deployment-prod/<concern>
```

### The branches

| Branch | Purpose |
|---|---|
| `master` | Repository default; historical baseline. |
| `deployment-dev` | Integration branch. **Every change enters here first.** |
| `deployment-stage` | Pre-release verification. The mandatory gate before UAT/prod. |
| `deployment-UAT` | Shared UAT environment. |
| `deployment-uat/<concern>` | Per-tenant UAT, e.g. `deployment-uat/firsttrip`. |
| `deployment-prod/<concern>` | Per-tenant production, e.g. `deployment-prod/usb-air`. |
| `deployment-audit`, `deployment-demo`, `for-client` | Special-purpose environments. |
| `pipeline` | Holds the CI job definitions the root `.gitlab-ci.yml` includes. |
| `<module>` | Long-lived module integration branches (`asset-management`, `purchase-inventory`, `Requisition-approval`, `acc-redesign`). |

### Your feature branch

Branch from the **module branch** you are working in (or from `deployment-dev`
if the module has no long-lived branch). Name it:

```
<type>/<module>-<short-kebab-description>
fix/<module>-bug-<id>-<short-kebab-description>
```

`<type>` is one of `feat`, `fix`, `perf`, `refactor`, `chore`, `docs`, `style`.

```bash
git checkout asset-management
git pull
git checkout -b feat/asset-depreciation-schedule
```

Good: `feat/voucher-type-wise-gl-mapping`, `fix/bug-#156168`,
`perf/single-voucher-large-rows`.

Avoid: `tasfiq-issue-fix`, `voucher-optimization`, `table-optimization` — a
personal name or a bare noun tells a reviewer nothing six months later. Several
such branches exist; **do not copy them**.

Keep a branch short-lived. Rebase onto its target regularly so the MR stays a
small, reviewable diff.

---

## Commit message convention

**One commit = one unit of work.** Do not sweep ten unrelated files into a
single commit — it makes review shallow, `git bisect` useless, and cherry-picking
a fix to a concern branch nearly impossible. If you touched an unrelated thing
along the way, commit it separately.

### Format

```
<type>(<scope>): <imperative summary, <= 72 chars>

<body: WHY this change, what alternative was rejected, any risk>

Bug #<id>            <- required for every bug fix
Refs !<mr>           <- optional
```

**Types:** `feat`, `fix`, `perf`, `refactor`, `style`, `docs`, `chore`, `build`,
`ci`, `revert`.
**Scope:** the module or feature — `accounting`, `voucher`, `asset`,
`requisition`, `reconciliation`, `sidebar`, `theme`, `build`.

### Examples

```
fix(voucher): clear recon state when switching to a non-recon account

Picking a non-recon Chart of Account left reconGLType/isReconGL set, so the
"S / C / E account is required" rule kept demanding a party the (now empty)
dropdown could not offer, leaving the row unsubmittable with nothing on screen
explaining why. Cleared in all four account-selection entry points.

Bug #156168
```

```
feat(reconciliation): add run-history detail route

Nested under the list route rather than a top-level `:id/details`, which would
shadow other module routes.
```

```
chore(build): pin sanitize-html to exact 2.17.5

2.17.6 added "engines": node >= 22.12.0 and breaks the node:20 build image.
A tilde range still floats to 2.17.6 — only an exact pin prevents it.
```

### Rules

- **Every bug-fix commit must carry the bug number.** `Bug #156168` in the
  trailer, and the id in the branch name.
- Imperative mood: "add", "fix", "remove" — not "added", "fixing".
- No `wip`, `update`, `changes`, `fix issue`, `package updated`. If you cannot
  summarize the commit in one line, it is probably more than one commit.
- The body is where the value is. Explain **why**; the diff already shows what.

---

## Merge requests

Open an MR for **every** change — including promotions between deployment
branches. Direct pushes to any `deployment-*` branch are not part of this
process.

**MR title:** same format as the commit summary.

**MR description must state:**

- What changed and why, in prose.
- Bug / task IDs (`Bug #156168`).
- **New or changed env variables** — other developers and every deployment
  branch need updating.
- Screenshots or a short clip for any UI change, light **and** dark mode.
- Migration or backend dependency: does this need an API deployed first?
- Anything deliberately left out of scope.

**Before requesting review:**

- [ ] `yarn lint` clean (no new warnings, zero errors)
- [ ] `yarn build` succeeds — for dependency, alias or import-resolution changes
- [ ] Manually exercised the happy path *and* one failure path
- [ ] Checked both light and dark theme
- [ ] Checked below 1024px (the sidebar switches to overlay mode there)
- [ ] Touched files' import blocks converted to the alias/group convention
- [ ] No `.env`, secrets, `console.log`, commented-out debris or stray
      debug routes in the diff
- [ ] Commits squashed into meaningful units — not one per keystroke

**Reviewers:** at least one, and it should not be the author. Prefer someone who
owns the module. Resolve every thread before merge.

---

## Hotfixes and cherry-picks

**A hotfix still starts on `deployment-dev`.** There is no path that skips it,
and none that skips `deployment-stage`.

### Urgent fix to an already-released concern

```bash
# 1. Fix it, targeting dev, as a normal small commit
git checkout -b fix/voucher-bug-156168 deployment-dev
# … commit …  -> MR -> deployment-dev  -> verify on dev

# 2. Cherry-pick that single commit to stage -> MR -> verify on stage
git checkout -b hotfix/stage-156168 deployment-stage
git cherry-pick <sha>

# 3. Only after stage is verified, cherry-pick to the affected concern's UAT
git checkout -b hotfix/uat-firsttrip-156168 deployment-uat/firsttrip
git cherry-pick <sha>

# 4. Then to that concern's production branch
git checkout -b hotfix/prod-firsttrip-156168 deployment-prod/firsttrip
git cherry-pick <sha>
```

Each step is its own MR. Each step is verified before the next begins.

### Why the commits must be small

Cherry-picking is the whole reason for the one-commit-one-change rule. A commit
that mixes a bug fix with unrelated refactoring cannot be picked cleanly onto a
concern branch that has diverged — you either drag unwanted changes into
production or spend the outage resolving conflicts.

> **After any cherry-pick that touches import blocks, run `yarn lint` on the
> result.** Cherry-picking an import-block edit onto a diverged branch has
> silently dropped an import in this repo, and `vite build` stayed green — only
> `no-undef` caught it.

### Concern-specific fixes

A fix that applies to only one tenant follows the same route: dev → stage →
that concern's UAT → that concern's prod. It passes through the shared branches
even though only one concern needs it, so the shared history stays complete and
the next concern to hit the same bug already has the fix.

---

## Releases, tags and release notes

### Tag every production release

Existing pattern in this repo — keep it:

```
<concern>/v<MAJOR>.<MINOR>.<PATCH>
```

Examples already in use: `usb-air/v1.0.0`, `airastra/v1.0.0`,
`usbleather/v1.0.0`, `vibrant/v1.0.0`.
(`demo_v1.0`, `demo_v1.1` predate the convention — legacy, do not imitate.)

### Version rules (semver, adapted)

| Segment | Bump when |
|---|---|
| **MAJOR** | Breaking change: a backend contract the old build cannot talk to, a required new env variable, a re-login-forcing auth change, a removed module. |
| **MINOR** | New feature, new screen, new route — backwards compatible. |
| **PATCH** | Bug fix, copy change, style fix. No new capability. |

### How to tag

Always **annotated**, never lightweight — only annotated tags carry an author,
a date and a message.

```bash
git checkout deployment-prod/firsttrip
git pull
git tag -a firsttrip/v1.3.0 -m "firsttrip v1.3.0 — voucher GL mapping, asset depreciation scheduler"
git push origin firsttrip/v1.3.0
```

Then create a **GitLab Release** on that tag with full notes.

### Release notes template

```markdown
## firsttrip/v1.3.0 — 2026-09-20

**Compare:** firsttrip/v1.2.1 → firsttrip/v1.3.0

### Added
- Voucher-type-wise GL mapping screen (`/voucher-type-gl-mapping`). !412
- Asset depreciation scheduler. !398

### Fixed
- Recon party field stayed required after switching to a non-recon account. Bug #156168, !421
- Batch voucher totals row misaligned after the Reference column was added. Bug #155902, !419

### Changed
- Sidebar collapses to overlay below 1024px instead of a mini rail. !388

### Environment / deployment notes
- **New required variable:** `VITE_RECONCILIATION_BASE_URL`. Must be set in the
  build environment before `docker build` — it is compile-time inlined.
- Requires accounting API >= 2.4.0 (new `dimensionItem` payload key).

### Known issues
- Batch voucher remains create-only; editing a saved batch is not supported.
```

Why this shape matters: because the notes list bug numbers and MR references,
`git diff <old-tag>..<new-tag>` and the compare line together answer "what
exactly went out in 1.3.0?" without anyone reconstructing it from commit
archaeology.

### Useful commands

```bash
git tag -l 'firsttrip/*' --sort=-v:refname          # that concern's releases, newest first
git log --oneline firsttrip/v1.2.1..firsttrip/v1.3.0
git diff --stat firsttrip/v1.2.1..firsttrip/v1.3.0
git describe --tags --abbrev=0                      # nearest tag reachable from HEAD
```

---

## CI/CD

The root [`.gitlab-ci.yml`](.gitlab-ci.yml) contains **no jobs** — it only
`include`s job definitions from the **`pipeline` branch**, selected by the
branch being built:

| Branch built | Included job file (on `pipeline`) |
|---|---|
| `deployment-dev` | `/deployment-dev/.gitlab-ci-airlines-dev.yml` |
| `deployment-stage` | `/deployment-stage/.gitlab-ci-airlines-stage.yml` |
| `deployment-audit` | `/deployment-audit/.gitlab-ci-airlines-audit.yml` |
| `deployment-UAT` | `/deployment-UAT/.gitlab-ci-airlines-uat.yml` |
| `for-client` | `/deployment-client-dev/.gitlab-ci-client-dev.yml` |
| anything else | `/default/.gitlab-ci-default.yml` |

So **changing the build or deploy steps means an MR against the `pipeline`
branch**, not this one. Editing the root file only changes *which* pipeline is
selected.

The image is built by [`Dockerfile`](Dockerfile): `node:24.21-alpine` builder →
`yarn install --frozen-lockfile` → `yarn build` → static `build/` served by
nginx ([`nginx.conf`](nginx.conf)) on port 3000.
[`compose.yml`](compose.yml) maps it to host port 4500 for local container runs.

The Content-Security-Policy in that file scopes itself per deployment: an
nginx `map` derives the parent domain from the request's `Host` header, so
each response advertises only the domain it was reached through rather than
every tenant. No per-environment configuration is involved. A deployment whose
API lives under a *different* parent domain than its frontend has to add that
parent explicitly in `nginx.conf`.

> The build heap cap (`NODE_OPTIONS=--max-old-space-size=2048`) lives in
> `package.json`'s `build` script. An inline `NODE_OPTIONS` there **overrides**
> any value set in the Dockerfile or CI, so keep it in that one place.

### Release version

The signed-in footer shows the build's release version — `v1.1.0`, with the
full `git describe` id (`airastra/v1.1.0-16-ga012738e5`) in its tooltip. It is
never edited by hand and never stored in the backend: the release tag *is* the
version. CI passes it as a build arg, the Dockerfile exports it as
`VITE_APP_VERSION`, and Vite inlines it ([`appVersion.js`](src/utilities/appVersion.js)).

```yaml
build-uat:
  variables:
    GIT_DEPTH: 0          # describe needs history reaching back to the tag
  script:
    - cp -a "$DEV_CONFIG_FILE" .
    - docker build --build-arg APP_VERSION="$(git describe --tags --match 'airastra/v*' 2>/dev/null)" -t "$IMAGE_NAME:$TAG" .
```

- `--tags` — without it `git describe` only sees annotated tags, and not every
  release tag here is annotated.
- `--match '<client>/v*'` — UAT branches keep merging from `deployment-stage`,
  so a bare describe can land on a nearer `stage/v*` tag.
- No arg (or no matching tag) → no version is shown, including on the deployed
  dev server (it is a production build). Only a local `npm run dev` shows
  `vDevelopment`.
- Shown only after login. The login, change-password and authenticator screens
  deliberately omit it: a version on a public page fingerprints the build.
- `deployment-prod/*` branches have no job file on `pipeline` (they fall
  through to `default`), so whatever builds production must pass the same arg.

---

## End-to-end tests (Playwright)

A Playwright suite lives in [`e2e/`](e2e/) and drives the real app through
`data-testid` hooks built into the shared components. It targets the **Odoo
shell only**, on **`deployment-dev` and `deployment-stage`** (not UAT).

### Running

```bash
cp .env.e2e.example .env.e2e    # then fill in E2E_USER / E2E_PASSWORD
yarn e2e:setup                  # once per machine: browser + its libraries
yarn e2e                        # starts (or reuses) the dev server on :3000
E2E_BASE_URL=http://10.70.57.91:4000 yarn e2e   # against deployed dev instead
```

`e2e/auth.setup.js` logs in once through the UI per run and saves the session
to `e2e/.auth/user.json` (gitignored); every spec reuses it. The test account
must have **no 2FA** and **no pending forced password/authenticator change** —
setup fails with an explicit message for each of those rather than timing out.

| Variable | Purpose |
|---|---|
| `E2E_USER` / `E2E_PASSWORD` | Test account. `.env.e2e` locally, masked CI variables in CI. Never in a spec. |
| `E2E_BASE_URL` | Empty = local dev server (auto-started). Set it to test a deployed host. |
| `E2E_LD_LIBRARY_PATH` | Where the browser's system libraries live. Written by `yarn e2e:setup`; leave empty if the machine already has them. |
| `E2E_CHROMIUM_PATH` | Optional: use an already-downloaded Chromium instead of the matching one. |
| `E2E_WORKERS` | Parallel workers. Defaults to **1** — dev and stage are shared environments. |

**Machines without sudo** (WSL, locked-down laptops) can't run
`npx playwright install --with-deps`, because the browser's system libraries
need root. Run `yarn e2e:setup` instead
([`e2e/scripts/setup-local-browser.sh`](e2e/scripts/setup-local-browser.sh)):
it downloads the Chromium build matching `@playwright/test`, fetches any
missing libraries with `apt-get download` + `dpkg-deb -x` (no root) into
`~/.cache/usb-e2e` — outside `/tmp`, so a reboot doesn't wipe them — and
records the path in `.env.e2e`. It only fetches what is still missing, so
re-running it is safe; re-run it after upgrading `@playwright/test`. If it
reports a library it couldn't resolve, it prints the name — find the package
with `apt-cache search` and add it to the script's `PKGS` list. CI needs none of
this: it runs in Playwright's own Docker image.

### What the suite covers

| Spec | Covers |
|---|---|
| `smoke.spec.js` | Landing page (`/`) renders signed in; protected route redirects to login signed out |
| `shared-components.spec.js` | List page (control panel, card header, filters, table, row actions), add-form modal with required-field errors, report preview into a `DataTable` |
| `navigation.spec.js` | Menu search (hit and miss), home-menu module grid, navbar dropdown → leaf navigation |
| `voucher.spec.js` | Batch voucher rows add/remove, Account Details popup, add/remove voucher, validation on empty submit; single voucher opens from the unposted list |

Nothing in the suite writes to the ledger yet: the only submits are ones that
client-side validation stops.

### Test ID reference

IDs are derived from props the components already carry — never from display
text, because labels get renamed and a text locator breaks silently.

| Hook | Where |
|---|---|
| `field-<rhf name>`, `…-error`, `…-help` | Every `CommonInputFields` field (all types) and every `CommonFilterFields` field |
| `common-table`, `table-row` (+`data-row-index`), `table-cell-<heading key>`, `table-cell-sl`, `table-action-<name>`, `table-search`, `table-pagination`, `table-page-size` | `CommonTable` |
| `datatable`, `datatable-row` (+`data-row-index`), `datatable-cell-<column id>`, `datatable-action-<name>`, `datatable-search` | `DataTable` |
| `table-empty`, `table-loading` | Empty / loading state, both table components |
| `card-header`, `-title`, `-filter`, `-add`, `-close` | `CommonCardHeader` |
| `filter-panel`, `filter-search`, `filter-clear` | `CommonFilterFields` |
| `modal`, `modal-title`, `modal-body` | `CommonModal` (override with its `testId` prop) |
| `form-title`, `form-close` | `CommonFormLayout` |
| `control-panel`, `cp-back`, `cp-primary-action`, `cp-breadcrumb`, `cp-breadcrumb-item`, `cp-breadcrumb-current`, `cp-search`, `cp-facet`, `cp-pager-*`, `cp-view-<key>` | `OdooControlPanel` (and so every `AccPageTitle` / `PageTitle`) |
| `actions-toggle`, `actions-item-<key>` | `ActionsCog` |
| `navbar`, `nav-app-grid-toggle`, `nav-home`, `nav-menus`, `nav-menu-<name>`, `nav-section-<name>`, `nav-item-<route>`, `nav-menu-search`, `nav-submodule`, `nav-submodule-<name>`, `nav-branch`, `nav-theme-toggle`, `nav-burger`, `nav-tray`, `nav-tray-submodule`, `nav-tray-submodule-<name>` | Odoo navbar (`nav-section-*` = a level-2 group heading in a root dropdown; `nav-submodule-*` = a toggle button, present only when there are 1–3 submodules; `nav-tray-submodule*` = the same switcher inside the burger tray, phones only) |
| `app-grid`, `app-grid-search`, `app-grid-close`, `app-tile-<name>` | Home-menu module grid |
| `menu-search`, `menu-search-input`, `menu-search-result`, `menu-search-empty`, `menu-search-close` | Menu search |
| `landing-page`, `landing-welcome`, `landing-quick-access`, `quick-access-tile-<route>`, `quick-access-remove-<route>`, `quick-access-add`, `quick-access-picker` (+`-title`, `-body`, `-search`, `-empty`), `quick-access-option-<route>`, `landing-recent`, `recent-page-<route>`, `landing-recent-empty`, `landing-help` | Landing page (`/`) |
| `login-email`, `login-password`, `login-submit`, `login-otp` | Login |
| `user-table`, `user-avatar` (`data-has-image` once the picture shows), `user-role-badge`, `user-role-groups`, `user-role-summary`, `user-role-expand-all`, `user-role-collapse-all`, `user-role-group` (+`data-role-id`), `user-role-group-toggle`, `user-group-table` | Users (`/users`); `cp-view-list` / `cp-view-role` switch to the By role view (`?view=role`), absent on a multi-branch company |
| `voucher` (+`data-voucher-index`), `voucher-title`, `voucher-toggle`, `voucher-exclude-tax`, `voucher-delete`, `voucher-add`, `voucher-toggle-all`, `voucher-submit`, `voucher-clear` | Batch voucher |
| `voucher-rows`, `voucher-row` (+`data-row-index`), `voucher-row-add`, `voucher-row-remove`, `voucher-row-attachment`, `voucher-row-attachment-count`, `voucher-balance-error` | Batch **and** single voucher (same IDs, so one set of helpers drives both) |
| `bank-reference-note` | Batch **and** single voucher: the line under the row table saying whether the bank reference will be copied on submit (one per voucher in batch) |
| `account-details`, `offset-account-details`, `…-error`, `…-popup`, `…-popup-confirm` | `OverlayInput` + its portalled popup |
| `attachment-dropzone`, `attachment-input`, `attachment-upload`, `attachment-row` (+`data-attachment-kind`), `attachment-remove`, `attachment-extax` | Row attachment modal |

Action names (`<name>` / `<key>`): the CRUD permission codes map to
`view` / `add` / `update` / `delete`; anything else falls back to an explicit
`action.testId`, then the slugified tooltip/label, then its position. Nav
**leaves** are keyed by route (identical in every environment); parent menus
and app tiles by name, because their ids are per-environment GUIDs.

### Writing a spec

Use the helpers in [`e2e/support/ui.js`](e2e/support/ui.js) — `openPage`,
`field`, `fillField`, `selectOption`, `fillDate`, `waitForTable`, `rowAction`,
`runCogAction`, `expandVoucher`, `rowField`, `confirmDialog`. Wait on state
(`waitForTable`, `toBeVisible`), **never** `waitForTimeout`. Match text only for
environment data you can't key otherwise (a menu name, a customer).

These traps were each hit while building the suite — the helpers already
handle them:

- **Most date fields start empty** (only Voucher / Batch Date default to
  today) and show a `DD MMM YYYY` hint. Set dates explicitly via `fillDate`.
- **Date inputs are a segmented mask.** `fill('01 Sep 2026')` leaves the raw
  pattern and typing the formatted text garbles it; `fillDate` types the
  digits `ddMMyyyy`.
- **Long react-select lists (> 100 options) are virtualised** — only the rows
  in view exist in the DOM; shorter lists render in full. The menu is also
  portalled to `<body>`. `selectOption` types to filter, then clicks from the
  page, which works either way.
- **Portals escape row scoping** — the Account Details popup and every
  react-select menu. Look them up from `page`, not from inside the row.
- **Dimension fields are `field-dimension_<guid>`** and the GUIDs differ per
  environment: `getByTestId(/^field-dimension_/).filter({ hasText: 'Department' })`.
- **Voucher rows are inert until date + type are set**, and a batch voucher's
  delete button lives inside that inert table — pick a type first. A newly
  added batch voucher also starts collapsed (`expandVoucher`).
- **Reports hide their table in a collapsed accordion** until Preview.
- **Some pages render two `DataTable`s** (the voucher list's Unposted/Posted
  tabs) — scope with `.filter({ visible: true })`.
- **The landing page (`/`) has no control panel** — use `openDashboard`, not
  `openPage`. (The accounting dashboard moved to `/accounting-dashboard`, a
  normal screen with one.)
- **A modal's static backdrop covers the page header**, so close a form from
  inside the modal (`form-close`), exactly as a user must.

### Adding IDs to a new component

Put the hook on the **shared component**, not on each page, and derive it from
an existing prop. Destructure any new `testId` prop instead of letting it fall
through a `...rest` spread — several shared components forward `rest` into
react-select, which rejects unknown props. Add the new hook to the table above.

### CI

[`e2e/ci/gitlab-e2e-jobs.yml`](e2e/ci/gitlab-e2e-jobs.yml) holds ready-made
`e2e-dev` / `e2e-stage` jobs. They are **not active yet**: pipeline
definitions live on the `pipeline` branch, so enabling them is an MR there
(steps are in the file's header), plus two masked CI variables, `E2E_USER` and
`E2E_PASSWORD`. The jobs run after deploy, on the same shell runner, inside
Playwright's image — keep its tag equal to `@playwright/test`'s version.

---

## Code quality

- **ESLint** — [`.eslintrc.js`](.eslintrc.js). Several rules are deliberately
  off (`react/prop-types`, `react-hooks/exhaustive-deps`,
  `react-hooks/rules-of-hooks`). That makes `no-undef` and `no-unused-vars` the
  load-bearing ones. Treat a new warning as something to fix, not to inherit.
- **Prettier** — [`.prettierrc`](.prettierrc): single quotes, 2-space indent, no
  trailing commas, LF endings. Run `yarn format` on files you touched; do not
  reformat files you did not.
- **SonarQube** — [`sonar-project.properties`](sonar-project.properties). Two
  rules are ignored repo-wide with the reasoning documented inline. If you need
  a third exception, add a numbered block **with a comment explaining why**.
- **End-to-end suite (Playwright)** — see
  [End-to-end tests](#end-to-end-tests-playwright). There are still **no unit
  tests**, so for logic the suite doesn't reach, say in the MR description what
  you actually exercised.

---

## Recommended practices not yet adopted

These are proposals, not current repo state. Each would remove a class of
recurring problem.

1. **Commit-time enforcement (husky + lint-staged + commitlint).** A
   `feat/husky-implementation` branch exists but is unmerged. `pre-commit`
   running `eslint --fix` on staged files plus `commit-msg` validating
   Conventional Commits would make the two most-broken rules in this document
   self-enforcing instead of review-dependent.
2. **Pin the toolchain.** Add `.nvmrc` (`24.21`) and an `engines` field so
   Node drift cannot produce a local/CI mismatch.
3. **Settle on one package manager.** Two tracked lockfiles can disagree.
   Yarn is what the Docker build uses; dropping `package-lock.json` (and its
   stale `.gitignore` entry) would end the ambiguity.
4. **Add `yarn lint` as a blocking CI job on every MR**, so the rule above stops
   depending on discipline.
5. **Protect the deployment branches** in GitLab — no direct push, MR approval
   required, and prod branches restricted to maintainers.
6. **Merge-request templates** in `.gitlab/merge_request_templates/` so the
   checklist above appears automatically.
7. **A `CHANGELOG.md`** maintained alongside the tags, so the history is
   readable without leaving the repo.
8. **Rotate the hardcoded fallbacks.** `src/constants/envVariables.js` and
   `src/utilities/firebaseFcm.js` ship hardcoded credentials as fallbacks. The
   goal, already noted in `.env.example`, is to rotate them, supply them only
   via env/CI variables, and delete the fallbacks.
9. **A unit-test layer** — the Playwright suite covers screens end to end, but
   a thin Vitest layer over the payload builders and validation schemas would
   still pay for itself; those are where the subtle bugs in this codebase have
   actually lived, and they are cheaper to pin down below the UI.

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Blank page, console `Cannot access 'X' before initialization` | `const` ordering in `src/constants/prodVariables.js` (TDZ). Recurs per deployment branch. |
| App hits the wrong backend after a deploy | `.env` was not present at **build** time. These are compile-time inlined; rebuild. |
| Runtime `ReferenceError` on a page that built fine | An import was dropped. Run `yarn lint` — `no-undef` catches it, the build does not. |
| `Duplicate route found: /x` in the console | Two modules registered the same path. Dev-only check from `routerUtils.js`. |
| New page missing from the sidebar | The backend menu entry's `frontendRoute` does not match your route `path`. |
| Editor resolves `@accounting/...` but the build fails | The alias was added to `jsconfig.json` but not `vite.config.mjs` (or vice versa). |
| Docker build fails with `engine "node" is incompatible` | A dependency's new patch release added an `engines` constraint. Pin the exact last-good version — a `~` range still floats. |
| Build runs out of memory | `react-icons` barrel imports dominate the graph; see the subset plugin in `vite-plugin-react-icons-subset.mjs`. |
