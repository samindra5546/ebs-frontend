# Released Versions — release dashboard (2026-10-07)

`src/accounting/pages/ReleasedVersions/`. Rebuilt from a list of accordions
into a manager-facing dashboard. Read-only.

## No menu permission needed (2026-11-26, user request)
Like System Health, the three routes open for every signed-in user without a
backend menu entry: `RELEASED_VERSIONS_ROUTE` (`pathName.js`) is in
`MENU_FREE_ROUTES` in `context/UserProvider.jsx`, and in the permission tool's
`EXEMPT_ROUTES`, so it no longer suggests "Add menu Released Versions". The
pages still call `useAccessPermission()`: with no menu that allows everything;
a menu that does exist still applies its own codes. No menu also means no
sidebar/navbar link: reached by URL only.
**Backend:** outside local dev (`GIT_API_ENABLED` false) the page calls
`ReleaseVersion/GetAll` with `X-Active-Route: released-versions`. Where
role-wise API permission is on, a route with no menu 403s unless that API is
Skip tier - see [[role-wise-api-permission-tiers]] (user memory).

## Routes (all share the `released-versions` first segment)
- `/released-versions` — summary only: KPI tiles (QA, Stakeholders, Live on
  latest, Awaiting Live — each a link into the status page, pre-filtered),
  release-activity chart, release coverage + "Waiting for Live".
- `/released-versions/status[?status=<status>]` — the QA panel and the
  stakeholder × UAT/Live table. Moved off the dashboard at the user's request
  ("too much information"). The filter lives in the URL so tiles can deep-link.
- `/released-versions/details?tag=<tag>` — rendered notes, "cut from" branch,
  per-environment verdict, contents list, prev/next. Tag is a QUERY param
  because tags contain `/`. Back = history-back, or the dashboard when there
  is no in-app history (`location.key === 'default'`).

## The pipeline (confirmed by the user 2026-10-07)
- `deployment-stage` — **QA**, ONE branch shared by every stakeholder. All dev
  work lands here, then is split per client. Shown as one panel, never a column.
- `deployment-uat/<client>` — that client's UAT. **One per stakeholder: the
  UAT branches ARE the stakeholder list** (17). Do not derive stakeholders from
  tags — tags miss untagged clients and invent rows for stray prefixes.
- `deployment-prod/<client>` — that client's Live (12; not every client has one).
- Anything else under `deployment-` (dev, demo, audit, legacy `deployment-UAT`
  with no slash) is not part of the client pipeline and is ignored.

## Which branch a tag was cut from is NOT recorded — the name carries it
Git stores only the commit a tag points at; GitLab's "Create from" just
resolves a commit and is not saved; these tags are lightweight (`message: ""`).
So the page relies on the NAMING CONVENTION:
- `stage/v1.2.0` (or `qa/...`) → cut from deployment-stage → a QA version.
  None exist yet (2026-10-07); the QA panel says so and shows the convention.
- `<client>/v1.2.0` → cut from `deployment-uat/<client>` → that client's release.
A tag whose prefix matches no UAT branch is listed in a note on the status
page ("does not match any deployment-uat branch"), never silently dropped.

## Request budget: 2 GitLab calls per load (was 15)
`gitlabReleaseFeed.js` (dev-only reference implementation of the backend
contract): tag list + `branches?search=^deployment-`. The convention answers
QA/UAT for free (newest tag of the prefix). Live = UAT's tag while the prod head
IS the UAT head (prod is fast-forwarded; true for all 12 today). Only a client
whose prod head has diverged costs `merge_base` calls, walking its tags newest
first. The earlier version did a merge_base per branch on every load — the user
flagged the network tab. React Query `staleTime` 5 min shares the result across
all three routes.

`hasUntaggedChanges` = branch head ≠ the tag's commit → the environment runs
commits after its tag. True for every tagged client today (branches keep
merging from stage after tagging) — shown as a muted note, not an error.

## Backend contract (NOT built yet — prod shows "Not reported" until it is)
`GetReleasedVersions` must add a top-level `deployments` sibling to `data`:
```json
{ "data": [ /* GitLab tags, unchanged */ ],
  "deployments": [ { "environment": "qa" | "uat" | "live",
                     "branch": "deployment-uat/air-astra",
                     "commitId": "<head sha>",
                     "committedDate": "<head commit date>",
                     "tagName": "airastra/v1.1.0" | null } ] }
```
One entry for `deployment-stage` and one per `deployment-uat/*` /
`deployment-prod/*`. `deployments` ABSENT = "not reported" (stakeholders then
fall back to tag prefixes); an EMPTY array = reported, none exist.

## Dev-only GitLab path keeps the token out of the bundle
`import.meta.env.DEV ? VITE_GIT_TOKEN : undefined` — verified (twice,
2026-10-07) the token string is absent from a production build. The fetch code
itself still ships (inert: `GIT_API_ENABLED` is false). Never read
`VITE_GIT_TOKEN` outside that ternary. Tags page at `per_page=100` following
`X-Next-Page` (GitLab defaults to 20, which the old page silently stopped at).

## Markdown is parsed in-house, rendered as React elements
`markdown.js` (parse) + `components/MarkdownNotes.jsx` (render). No
`dangerouslySetInnerHTML`, no library, no sanitiser to keep right: `<script>`
renders as text, only http(s)/mailto become links. Soft line breaks are kept
(authors write one change per bare line). The old `releaseNotes()` stripped a
leading `*` per line, which turned `**OTA Reconciliation**` into `*OTA…` — it
is gone. Don't add `_italic_`: avoiding it is what keeps `snake_case` intact
without a lookbehind regex (Safari < 16.4 throws on those at parse time).

## Styling traps
- `.odoo-table-wrap .table > tbody > tr > td` (0-2-3) centres and one-lines
  every cell; the matrix needs `:global(.odoo-table-wrap).matrixWrap …` (0-3-3).
- Recharts colours come from CSS (`.activityChart :global(.recharts-…)`): an
  SVG `fill` ATTRIBUTE cannot read `var(--primary)`; a stylesheet rule beats it.
