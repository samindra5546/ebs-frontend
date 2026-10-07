# Released Versions — release dashboard (2026-10-07)

`src/accounting/pages/ReleasedVersions/`. Rebuilt from a list of accordions
into a manager-facing dashboard + a details route. Read-only.

## Routes
- `/released-versions` — KPI tiles, release-activity chart, rollout meters +
  "waiting for promotion", and the stakeholder × QA/UAT/Live matrix.
- `/released-versions/details?tag=<tag>` — rendered notes, per-environment
  verdict (Running now / Superseded / Not yet deployed), contents list,
  prev/next version. Tag is a QUERY param because tags contain `/`.
  Same first path segment, so it inherits the dashboard's menu permission.

## Environments ARE the deployment branches — nothing is tracked by hand
CI deploys `deployment-uat/<client>` to UAT and `deployment-prod/<client>` to
Live; release tags are cut on the UAT branch and merged forward. So:
- **QA** = every tag of that stakeholder (the release candidates).
- **UAT / Live** = the newest of that stakeholder's tags that is an ANCESTOR of
  the branch head (GitLab `merge_base(tag, head) == tag`).

Tag prefix and branch slug don't spell the client the same way
(`airastra/…` vs `deployment-uat/air-astra`) — joined by `stakeholderKey()`
(lower-case, separators dropped). Label prefers the UAT slug; `usb…` words are
split (`usbleather` → "USB Leather").

## Backend contract (NOT built yet — prod shows "Not reported" until it is)
`GetReleasedVersions` must add a top-level `deployments` sibling to `data`:
```json
{ "data": [ /* GitLab tags, unchanged */ ],
  "deployments": [ { "environment": "uat" | "live",
                     "branch": "deployment-uat/air-astra",
                     "commitId": "<head sha>",
                     "tagName": "airastra/v1.1.0" | null } ] }
```
One entry per `deployment-uat/*` / `deployment-prod/*` branch; `tagName` null
when no tag of that stakeholder is reachable. `deployments` ABSENT = "not
reported" (every UAT/Live cell says so); an EMPTY array = reported, none exist.
`gitlabReleaseFeed.js` (dev-only) is the reference implementation: 1 tags
list + 1 branches list + a merge_base walk, shared per stakeholder+head since
prod is usually fast-forwarded to UAT — 13 requests for 29 branches.

## Dev-only GitLab path keeps the token out of the bundle
`import.meta.env.DEV ? VITE_GIT_TOKEN : undefined` — verified 2026-10-07 the
token string is absent from a production build. The fetch code itself still
ships (inert: `GIT_API_ENABLED` is false). Never read `VITE_GIT_TOKEN` outside
that ternary. Also fixed: GitLab pages at 20 rows by default — now follows
`X-Next-Page` at `per_page=100`.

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
