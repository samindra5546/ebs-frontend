# In-app notifications (navbar bell, SignalR) - built 2026-11-10

Branch `notification-config`. Backend contract: `docs/notification_hub.md`
(written by the backend team; live in their local Docker stack with the
Voucher Template reminder). **What the backend must send for every module:
`docs/notification-payload-spec.md`** (the doc to share; written after the
first live push, 2026-11-10). `docs/notifications-backend-contract.md` is the
older review, kept for the deployment checks.

**First live push (2026-11-10)** had no `priority`/`areaName`/`module`, and
`deliveredAt` in UTC with `Z` and 7 fractional digits (`...02.0374866Z`) - not
the UTC+6-without-offset the hub doc describes. Both forms parse. The adapter
accepts every enum as a number or a name in any case (`priority` 1-3 /
`"High"`, `display` flags 0-3 / `"Toast, Dialog"` / `["toast"]`, `severity`
1-4, `area` 9 / `"accountingTemplateReminder"`), parses `data` given as a JSON
string, and lets a payload `module` beat the type registry (`moduleOf`). The
template reminder skips its `AccountingTemplate/Get` lookup when
`data.voucherCategoryId` is sent. Node test: 49/49 on the real push + variants.

**Second live push (2026-11-11), after the spec:** every spec field present -
`areaName`, `module: "accounting"`, `priority: 2`, `display: 1`, `severity: 1`,
`referenceCode`, `branchName`, `actorName`, `data { voucherCategoryId,
templateName }`, `groupKey: null`, `deliveredAt` UTC `Z`. Checked 15/15 through
the adapter: toast only, no template lookup on click. `GetMyNotifications`
(same day) carries the same fields, paged as `{ data: { totalRecords,
currentPageNumber, pageSize, totalPages, hasNextPage, hasPreviousPage, data:
[...] } }` - parsed OK by `toPage`. Rows from before the change come back with
`display: 0` and `data`/`referenceCode`/`actorName` null (harmless: read rows,
click falls back to the template lookup). **Suspect ordering:** the first row
returned was the OLDEST of 3 (10 Nov, while an 11 Nov push existed); the bell
does not sort and paging assumes newest-first, so the backend must
`ORDER BY deliveredAt DESC`. Still open: a live `priority 3 / display 2` push
to see the dialog.

**Not on the shared dev server yet (checked 2026-11-10):** `:2001` swagger has
no `/api/Notification/*`; `POST /hubs/notifications/negotiate` answers 400 like
an unknown route (`/hubs/import` answers 401). Re-probe before assuming.

**Live on the backend's local Docker stack** (same day): the user points
`VITE_ACCOUNTING_BASE_URL` and `VITE_SOCKET_ACCOUNTING_BASE_URL` at
`http://10.70.33.153:8000/accounting` in `.env` and connects. Probe there:
inbox, MarkAsRead/MarkAllAsRead and hub negotiate all 401 without a token
(exists), unknown routes 400; swagger is open at `/accounting/swagger/v1/swagger.json`
and matches the frontend (`NotificationMarkReadDto { ids: uuid[] }`,
`NotificationChannel` 0-3, `NotificationScheduleSaveDto` keys = what the
reminder modal sends). Response bodies have no schema there - still unverified.

## Files - `src/common/notifications/`
| File | Role |
|---|---|
| `notificationConfig.js` | kill switch `NOTIFICATION_SERVICE_ENABLED` (true), hub URL = `SOCKET_ACCOUNTING_BASE_URL + /hubs/notifications`, inbox paths, `SERVER_UTC_OFFSET` (+06:00), priority -> display fallback, dialog/broadcast constants |
| `notificationAdapter.js` | THE ONLY file that knows the backend wire shape: `area` -> type name, `deliveredAt` (UTC+6, no offset) -> ISO, `isRead` -> `readAt`, branchId -> branchName (user's branches). Backend fields added later pass through and win |
| `notificationApi.js` | own axios instance + token interceptor (NOT `useGET`: Swal on 403). `GetMyNotifications` + `GetUnreadCount`, `PATCH MarkAsRead {ids}` / `MarkAllAsRead` (return the new count). Envelope `{statusCode,message,data,details}` |
| `notificationTypes.js` | registry keyed by `NotificationAreas` NAME: module, default priority, `target()` (sync, permission-checked), optional `resolve()` (async on click). `NOTIFICATION_AREA_NAMES` mirrors the backend numbers 1-9. Proposed areas already present |
| `useNotificationHub.js` | one connection, retries forever, also retries a failed FIRST start |
| `NotificationProvider.jsx` | in `AuthorizedOutlet` outside `key={pathname}`; service detection, toasts, dialog queue, BroadcastChannel, refresh on every (re)connect |
| `NotificationBell.jsx` (+ css) | systray bell in `OdooNavbar.jsx` |
| `notificationDialog.js` (+ css) | interactive Swal for `display: ['dialog']` |

Reminder channels (merged 2026-11-10 from `feat/template-new-requirement`,
which WON the conflict over this branch's own checkbox version - the
`toChannelFlags`/`fromChannelFlags` helpers are gone): the reminder modal's
"Notify by" is a multi-select fed by
`CommonDropdown/GetDropdownForNotificationChannels` (`toChannelOptions`, with a
static fallback), sent as `channels`. Only System or All reaches the bell; a
NEW reminder defaults to Email.

**Channel values = the backend's `NotificationChannel`: None 0, All 1, Email 2,
System 3 - NOT flags** (backend enum pasted by the user 2026-11-29). Before that
the frontend treated them as flags (Email 1 / System 2 / All 3, OR-ed), so every
save went out as a different channel: picked Email -> backend All, System ->
Email, All -> System. Fixed in `notificationConstants.js`: `optionsToChannels`
maps ticked options to ONE value (Email + System = All, never `2 | 3`),
`channelsToOptions` maps back, `toChannelValue` accepts a number 1-3 or a name
(incl. "ByEmail"); dropdown items are matched by name/code first, id second;
None is never offered. Reminders saved before the fix hold the wrong channel
and must be re-saved. Unused `NOTIFICATION_CHANNEL_EMAIL = 1` removed.
Node check 27/27 (every pick -> payload -> reopen).

**Every other enum cross-checked the same day against the backend's
`Accounting.Domain.Enums` (pasted by the user) - all match, no change:**
TargetType (User 1, AllUsers 2, Group 3, Role 4, Branch 5; Branch multi-branch
only - the modal's `isMultiBranch` combination rules already apply that),
Frequency (Monthly 1, Daily 2, Once 4, Yearly 5; never sent, derived by the
backend from repeat/date/month/day/time), Priority 1-3, Display flags
(None 0, Toast 1, Dialog 2; backend defaults Low->None, Normal->Toast,
High->Dialog = `DEFAULT_DISPLAY_BY_PRIORITY`), Severity 1-4, Status 1-6
(`NOTIFICATION_STATUS`). Not used by the frontend: NotificationSource,
NotificationDeliveryStatus, NotificationRequest*. The request-log enum names
the settings endpoints as `api/Notification/SaveAreaSettings`,
`PUT api/Notification/Preferences` and `api/NotificationPublish/Publish` - no
frontend screens for them yet. The same merge re-enabled the reminder
UI on `VoucherTemplateList.jsx` (on/off switch, "Reminder settings", "Send
reminder now"), and changed the save payload to `repeat/date/day/time/targets`
plus new `NOTIFICATION_FREQUENCY` / `NOTIFICATION_TARGET_TYPE` numbers.

**Reminder `priority` (2026-11-11):** `SaveNotification` now sends
`priority` (swagger `NotificationScheduleSaveDto.priority`, enum 1-3; the DTO is
`additionalProperties: false`, and every key the modal sends is in it). A
Priority select beside "Notify by", options from
`CommonDropdown/GetDropdownForNotificationPriorities` (`API.NOTIFICATION_PRIORITIES_DD`)
via `toPriorityOptions` (the item's id when it is 1-3, else its code or name; a
static Low/Normal/High list as the fallback). A new reminder defaults to
**Normal (2)** (`DEFAULT_NOTIFICATION_PRIORITY`), which matches what the backend
pushed for a reminder saved without one. A saved reminder is hydrated from
`notification.priority`, read as a number or a name. **Unverified:** the
dropdown's response shape (no schema in swagger, and it needs a token), and
whether `GetNotification` returns `priority`.

**Dev sample data REMOVED 2026-11-11** (user: tested against the real backend).
`sampleNotifications.js`, `SAMPLE_MODE_IN_DEV`, `isSampleMode` and the
"Sample data (dev only)" banner are gone; a server without the inbox now
shows no bell in dev too.

## Rules / traps
- **Do not re-enable the old `NotificationToggle`** (FirstTrip Firebase): its
  listener asks for browser notification permission on every load and, if
  refused, shows an undismissable modal blocking the app.
- **Service detection:** the first inbox call answering 400/404/405/501 = this
  server has no inbox -> bell hidden, no hub.
  Remembered in sessionStorage `usb.notifications.serviceMissing` (= API base
  URL) so reloads don't re-probe. Only the FIRST answer can say "missing";
  later 400s are ordinary errors. Other errors -> bell shows its error, hub
  keeps trying.
- **Template reminder target:** the single voucher RESETS rows + template when
  the voucher type changes, so `?templateId=` alone is a trap. `resolve()`
  GETs `AccountingTemplate/Get/{id}` for `voucherCategoryId`; missing or failed
  -> `/voucher-template` list.
- **Read state:** backend does not push it; same-browser tabs sync via
  BroadcastChannel (`usb-notifications-<userId>`), other devices on refresh,
  a tab returning after >60s re-reads. `NotificationsRead` hub event handled
  if the backend adds it.
- **Mount twice at login:** with no saved active branch (every fresh login)
  `AppOutlet` swaps the authorized area for its loader while menus load, so the
  provider mounts, unmounts, mounts. Pre-existing, app-wide; the first hub
  connection is closed by cleanup. Dev StrictMode doubles it again.
- **ESLint does not see a missing named export** (a stale
  `NOTIFICATION_BASE_URL` import passed lint). Verify with an esbuild bundle:
  `--packages=external` + the five `--alias` flags.
- Dialog rules: never `Swal.fire` over another Swal (it REPLACES it and
  silently cancels its promise); never over `.modal.show`; wait while the tab
  is hidden; 2+ waiting = one summary; seen-once per browser
  (`usb.notifications.dialogSeen.<userId>`); `titleText` + escaped `html`.
  "Later" overridden at 0-4-0 because the app paints `.swal2-cancel` red.
- Escape/focus: a control that unmounts or becomes `disabled` while focused
  drops focus to `<body>` and Escape stops closing the dropdown. Tick
  refocuses the row; Mark all uses `aria-disabled`.

## Verified (2026-11-10)
Node: reducer 11/11, adapter 15/15 (UTC+6 handling, area mapping, read state,
unknown areas), channel flags 10/10. Real Chromium, user's own `vite --host`
on :3000, backend mocked per `notification_hub.md` incl. the SignalR JSON
protocol over a mocked WebSocket: negotiate with Bearer, WS with
`access_token`, push -> toast + badge, PATCH bodies with inbox ids, badge from
the response, template reminder -> `/single-voucher?templateId&templateName&voucherCategoryId`,
other-branch note, cross-tab via BroadcastChannel (0 extra requests),
"5 minutes ago" correct with the browser in America/New_York, server error ->
error state + hub retries, no inbox -> no hub, no re-probe after reload.
Dialog regression passed. eslint clean; esbuild bundle resolves. **Not verified:** the real backend (not
reachable), `npm run build`, `npm run e2e`, the reminder modal in a browser.
