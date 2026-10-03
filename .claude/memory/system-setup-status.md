# System Setup Status — config-driven readiness page + global warning (2026-10-03)

The configuration that must exist before the system can take a transaction,
reported on one page and warned about on every other page. **Never restricts
navigation** — it only reports.

## Files
| File | Role |
|---|---|
| `src/accounting/systemSetup/systemSetupConfig.js` | **the one file to edit** — steps, order (`dependsOn`), rules, routes, instructions, warning mode |
| `src/accounting/systemSetup/setupStatusResolver.js` | pure status logic + `validateSetupConfig` (no React) |
| `src/accounting/systemSetup/SystemSetupStatusProvider.jsx` | the queries + ONE model (`useSystemSetupStatus`) |
| `src/accounting/systemSetup/SystemSetupNotifier.jsx` | toast / SweetAlert per page visit |
| `src/accounting/systemSetup/components/*` | page pieces + `systemSetup.module.css` |
| `src/accounting/pages/centralconfiguration/SystemSetupStatus.jsx` | the page, route `system-setup-status` |
| `src/outlets/AuthorizedOutlet.jsx` | mounts provider + notifier |
| `src/context/UserProvider.jsx` | lets the page through without a menu entry |

## How status is decided
Steps come from the config, in array order (disabled ones skipped and not
numbered). Each has a `source`:
- `backend` — a section of `GET CommonSetup/StatusAndData`. Complete = status
  "Configured" (case-insensitive) AND every `requiredFields` entry present AND
  `check` clean. **The backend's `isRequired` and `order` are ignored** — wrong.
- `probe` — a paginated `GetAll` with `PageSize: 1`; complete = ≥1 record.

Statuses: `complete` · `pending` (actionable) · `blocked` (a `dependsOn` step is
pending/blocked) · `unknown` (request failed / section missing / unrecognised
shape) · `loading`. **Unknown never counts as missing and never warns**, and an
unknown prerequisite does not block. A complete step is never re-labelled
blocked. A failed *refresh* keeps the last good answer (RQ v4 keeps `data`).

Agreed chain: steps 1-7 sequential (company → GL settings → voucher number
format → posting mode → amount separator → parent GL → chart of account);
fiscal year depends only on company; voucher category on fiscal year (its
numbering is per fiscal year). Interpretation of "1-7 are the actual order of
restriction" — change `dependsOn` if 8/9 belong in the chain.

## Warning behaviour
- One verdict per **pathname** change (not `location.key` — URL pagination
  pushes `?page=N` and would re-toast on every pager click).
- Warning-free: every ENABLED step's `routes`, the status page,
  `warning.extraExcludedRoutes` — matched on the first path segment, like menu
  permissions (`/fiscal-year` free, `/fiscal-year-closing` not).
- **Leaving a warning-free route triggers a refresh, and the verdict waits for
  it** (`notBefore` stamp vs `max(dataUpdatedAt, errorUpdatedAt)`), so finishing
  a step never produces a warning about that step. Also refreshes when the last
  answer is older than `refresh.staleAfterMs`, and on every status-page mount.
- Default `mode: 'toast'`. `swalOnceThenToast`/`swal` exist, but
  `e2e/support/ui.js`'s `confirmDialog()` clicks the first `.swal2-confirm` on
  screen, so a setup SweetAlert can hijack a spec. A setup SweetAlert never
  replaces one already open (Swal is a singleton — it would resolve someone's
  confirmation as dismissed).

## Traps (each one bit during the build)
- **Do not use accounting's `useGET` in the provider**: it opens a SweetAlert on
  any 403, and these requests run on every page for every user. The provider
  uses its own quiet fetcher on `accountingAxiosInstance`.
- The provider sits under the ROOT client (`securityQueryClient`, cacheTime 0)
  because `AuthorizedOutlet` is above `AccountingAdminOutlet`. It must stay
  OUTSIDE the `key={pathname}` wrapper or it remounts on every navigation.
- The toast body renders inside `ToastContainer` (ThemeContext) — **outside the
  router and UserProvider**. No hooks there; `navigate` arrives as a closure.
- `_table-basic.scss` pins every body cell to one line (`.table tbody tr td`,
  0-1-3); the summary table pushed its Action column off-screen until the text
  cells got a two-class `white-space: normal` rule.
- The tone classes must stay LAST in `systemSetup.module.css`: `.stepCircle`'s
  `border: 2px solid transparent` shorthand (same specificity) erased the
  blocked/unknown ring while they sat above it.
- `API.GetAllFiscalYear` ends in `?`; the fetcher strips it before adding params.

## Menu permission
`statusPage.requiresMenuPermission: false` (default) → `isActionValidForUser`
lets `/system-setup-status` through like `/user-profile`, because the warning
links every user there. `getAuthorizedMenuByPath` is unchanged. The page only
appears in navigation once a backend menu with that `frontendRoute` exists.

## Backend gaps (reported 2026-10-03)
1. `SetupSection` covers 5 of the 9 steps. Parent GL, Chart of Account, Fiscal
   Year and Voucher Category have no section → probed from
   `ChartOfParentAccount/GetAll`, `ChartofAccount/GetAll`,
   `FinancialYear/GetAll?IsEffective=true`, `VoucherCategory/GetAll`. Once the
   backend adds sections, switch each to `source: { type: 'backend', section }`.
2. `isRequired` marks the 3 dimension sections required (not on the agreed
   list); `order` puts AmountSeparator 6 / PostingMode 7 / NumberFormat 8 vs the
   agreed 5 / 4 / 3.
3. `overallStatus`, `requiredSections`, `configuredRequiredSections` are over
   those 8 sections, so they read "Completed 8/8" with no parent GL, COA, fiscal
   year or voucher category. Not used.
4. Only `"Configured"` has been observed; the not-configured literal is
   undocumented — swagger has no response schema for any CommonSetup endpoint
   (or for the probed `GetAll`s). Shapes are inferred.
5. `parentLength` comes back `0` until set (per create-or-update-parent-gl); the
   frontend requires `> 1` regardless of the section status.
6. `VoucherNumberFormat.data.id` is the empty GUID even when configured and
   locked — a saved format can't be told from a default by id.
7. `StatusAndData` returns the dimension-mapping tree unpaginated. Fetched once
   per session + after setup routes; if it grows, point the provider at
   `Status` + `StatusAndData/{section}` for the rule sections only (resolver
   already skips `requiredFields` when `data` is null).

## Verified
- 27 resolver checks against the real `StatusAndDataResp.json` + edge cases
  (esbuild bundle with `--alias:@accounting=./src/accounting --alias:@=./src`).
- Real Chromium, real app, fully mocked backend (`page.route` on every non-
  localhost URL, fake token in localStorage so InactivityWrapper stays put):
  toast content, toast → page, view switch, next-step button, no toast on setup
  routes, refresh-before-verdict after fixing a step, failures silent, all-
  complete silent, dark mode, 390px width with no horizontal overflow.
- `npm run build` green; eslint clean on every touched file.
- **Not run:** `npm run e2e` (logs into the shared dev backend and writes
  vouchers). If the dev data is incomplete, the toast sits top-right over the
  control-panel view switcher / actions cog.
