# System Health — config-driven setup status, global warning, strict gates (2026-10-03)

The configuration that must exist before the system can take a transaction:
reported on **System Health** (`/system-health`), warned about on every other
page, and - for strict prerequisites - enforced by a blocking SweetAlert on the
dependent step's own page.

## Files
| File | Role |
|---|---|
| `src/accounting/systemSetup/systemSetupConfig.js` | **the one file to edit** — steps, `dependsOn`, `strictDependsOn`, rules, routes, instructions, warning mode |
| `src/accounting/systemSetup/setupStatusResolver.js` | pure status logic + `validateSetupConfig` (no React) |
| `src/accounting/systemSetup/SystemSetupStatusProvider.jsx` | the queries + ONE model (`useSystemSetupStatus`) |
| `src/accounting/systemSetup/SystemSetupNotifier.jsx` | per page visit: toast (or SweetAlert) warning + strict gate |
| `src/accounting/systemSetup/components/*` | page pieces + `systemSetup.module.css` |
| `src/accounting/pages/centralconfiguration/SystemHealth.jsx` | the page; route constant `SYSTEM_HEALTH_PATH` |
| `src/outlets/AuthorizedOutlet.jsx` | mounts provider + notifier |
| `src/context/UserProvider.jsx` | lets the page through without a menu entry |

## How status is decided
Steps come from the config, in array order (disabled ones skipped and not
numbered). Each has a `source`:
- `backend` — a section of `GET CommonSetup/StatusAndData`. Complete = status
  "Configured" (case-insensitive) AND every `requiredFields` entry present AND
  `check` clean. **The backend's `isRequired` and `order` are ignored** — wrong.
- `probe` — a paginated `GetAll` with `PageSize: 1`; complete = ≥1 record.

Statuses: `complete` · `pending` (actionable) · `blocked` (a prerequisite is
unmet) · `unknown` (any non-200, section missing, unrecognised body) · `loading`.

**Checks are mandatory (user decision 2026-10-03).** `unknown` counts as NOT
done: it is in `summary.attentionSteps` (the toast lists it as "could not be
verified"), it blocks dependents, and it trips strict gates. A failed *refresh*
still keeps the last good answer (RQ v4 keeps `data` beside `isError`), so one
blip does not flap anything.

Rules set by the user:
- Company: name, short code, base currency, district, country.
- GL Settings: `parentLength` **> 3** (`MIN_PARENT_GL_LENGTH = 4`), checked
  even when the section says "Configured" (it comes back 0 until set).
- Fiscal Year: only ACTIVE years count (`IsEffective=true`).

## Order of restriction
`dependsOn` = soft (status "Waiting", toast only). `strictDependsOn` = hard.
- 1 → 5 soft chain (company → GL settings → number format → posting mode →
  amount separator); Parent GL soft-waits on Amount Separator.
- **Parent GL (6) strictly depends on GL Settings (2).**
- **Chart of Account (7) strictly depends on Parent GL (6).**
- Fiscal Year soft-depends on Company; Voucher Category on Fiscal Year.

`strictBlockers` is computed for every step **whatever its own status** — a
Parent GL step that already has records is still gated while GL Settings is
unmet, because its data hangs off GL Settings.

## The strict gate
On entering a gated route (`getStrictlyGatedRoutes`) the notifier re-checks
first (never trusts an older answer, except the first load which is fresh),
then - if `strictBlockers` is non-empty - fires a SweetAlert shaped like
`postedVoucherBlockedAlert`: no close button, no Escape, no outside click,
backdrop kept. Buttons: "Open <prerequisite>" (only if the role can open it)
and "View system health" (the cancel button). Browser Back while it is open
closes it (`Swal.close()` resolves with no `dismiss` reason → no navigation).
The open-gate marker is an **id**, not a boolean: a gate closed by navigation
resolves late and must not clear a newer gate's flag.

It is a UI block only — nothing stops the backend accepting a parent GL. The
red "View system health" is the app-wide `.swal2-cancel { --danger !important }`
rule in `_reset.scss`, not a choice made here.

On System Health a gated step shows a red **Page blocked** badge and its
button goes to the blocker ("Open Parent GL first") instead of into the gate.

## Warning behaviour
- One verdict per **pathname** change (not `location.key` — URL pagination
  pushes `?page=N` and would re-toast on every pager click).
- Warning-free: every ENABLED step's `routes`, System Health,
  `warning.extraExcludedRoutes` — matched on the first path segment, like menu
  permissions (`/fiscal-year` free, `/fiscal-year-closing` not).
- **Leaving a warning-free route triggers a refresh and the verdict waits for
  it** (`notBefore` stamped BEFORE `refresh()`, vs `max(dataUpdatedAt,
  errorUpdatedAt)`). Also refreshes past `refresh.staleAfterMs` and on every
  System Health mount.
- Default `mode: 'toast'`. `swalOnceThenToast`/`swal` exist, but
  `e2e/support/ui.js`'s `confirmDialog()` clicks the first `.swal2-confirm` on
  screen, so a setup SweetAlert can hijack a spec. A warning SweetAlert never
  replaces one already open.

## Traps (each one bit during the build)
- **Do not use accounting's `useGET` in the provider**: it opens a SweetAlert on
  any 403, and these requests run on every page for every user.
- The provider sits under the ROOT client (`securityQueryClient`, cacheTime 0)
  because `AuthorizedOutlet` is above `AccountingAdminOutlet`, and must stay
  OUTSIDE the `key={pathname}` wrapper or it remounts on every navigation.
- The toast body renders inside `ToastContainer` (ThemeContext) — **outside the
  router and UserProvider**. No hooks there; `navigate` arrives as a closure.
- `_table-basic.scss` pins every body cell to one line (`.table tbody tr td`,
  0-1-3); the summary table needed a two-class `white-space: normal` rule.
- The tone classes must stay LAST in `systemSetup.module.css` (`.stepCircle`'s
  `border` shorthand, same specificity, erased the blocked/unknown ring).
- `API.GetAllFiscalYear` ends in `?`; the fetcher strips it before adding params.

## Menu permission
`statusPage.requiresMenuPermission: false` (kept by the user) →
`isActionValidForUser` lets `/system-health` through like `/user-profile`.
It appears in navigation only once a backend menu with that `frontendRoute`
exists.

**The frontend exemption does not cover the backend.** The axios interceptor
sends the current page's first path segment as `X-Active-Route`, so requests
made ON `/system-health` are checked against a route the backend may not know
→ 403 → every step "Unverified". Registering the menu fixes it; adding it needs
no frontend change (2026-10-03):
- `frontendRoute` exactly `system-health` - no leading slash (UserProvider and
  MenuProvider both compare the bare first segment).
- Grant it to EVERY role: the toast and both gates send every user there.
- Keep `requiresMenuPermission: false` as the safety net; `true` would make the
  toast/gate link land roles without the menu on "Unauthorized".
- The page reads no permission hook, so the menu's component codes are inert.
- Not covered: on other pages the checks carry THAT page's route. Fine while the
  backend only asks "is this route in the user's menus"; if a normal page ever
  shows "could not be verified", the backend is rejecting the five check GETs
  for that route - allow-list them there, or send a fixed `X-Active-Route` for
  these requests (interceptor overwrites it today; only safe once every role
  has the menu).

## Backend gaps (reported 2026-10-03, acknowledged)
1. `SetupSection` covers 5 of the 9 steps; Parent GL, Chart of Account, Fiscal
   Year, Voucher Category are probed from their `GetAll`s. Once sections exist,
   switch each to `source: { type: 'backend', section }`.
2. `isRequired` marks the dimension sections required; `order` disagrees with
   the agreed one. 3. `overallStatus`/required counts are over those sections
   ("Completed 8/8" with nothing in parent GL/COA/FY/VC). 4. No response schema
   in swagger; only "Configured" observed. 5. `parentLength` 0 until set.
6. `VoucherNumberFormat.data.id` is the empty GUID even when configured.
7. `StatusAndData` returns the dimension-mapping tree unpaginated.

## Backend contract (agreed 2026-10-03, not shipped yet)
Proposed shapes live in `src/accounting/StatusResp.json` /
`StatusAndDataResp.json`: four new sections (`ChartOfParentAccount`,
`ChartOfAccount`, `FinancialYear`, `VoucherCategory`) at orders 6-9, dimension
sections 10-12 with `isRequired: false`, counts over required sections only.
`overallStatus` is the backend's `SetupOverallStatus` enum, mirrored as
`SETUP_OVERALL_STATUS` (nothing renders it yet).

**Principle stated to the backend: "what we get we show".** Business rules
(minimum parent length, which fiscal year is active, what counts as a GL, when
a section is Configured) are the backend's. The frontend's own `requiredFields`
/ `check` rules and the four probes are INTERIM stopgaps — when the sections
ship, switch steps 6-9 to `type: 'backend'` and delete the stopgap rules, or
the frontend can contradict the backend's status. The frontend keeps only
presentation: which page a step opens, instructions, the toast, the strict
page gates.

## Open
- GL Settings' own form (`gl-settings-validation-schema.js`) still accepts
  `parentLength` 1-3, which System Health then reports as not done. Raised with
  the user; not changed.

## Verified
- 34 resolver checks against the real `StatusAndDataResp.json` + edge cases
  (esbuild bundle, `--alias:@accounting=./src/accounting --alias:@=./src`).
- Real Chromium, real app, fully mocked backend (`page.route` on every
  non-localhost URL; fake token in localStorage so InactivityWrapper stays):
  toast flows, refresh-before-verdict, both gates (Escape/backdrop/no close
  button, "Open GL Settings", fix-then-return lifts it, Back closes it, "View
  system health"), service-down toast + gate, all-good silence, dark mode, 390px.
- `npm run build` green; eslint clean on every touched file.
- **Not run:** `npm run e2e` (shared dev backend, writes vouchers). If dev data
  is incomplete, the toast sits top-right over the control-panel view switcher
  / actions cog, and the gates block Parent GL / COA specs if those pages are
  driven while their prerequisite is unmet.
