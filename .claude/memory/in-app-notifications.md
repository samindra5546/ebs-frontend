# In-app notifications (navbar bell, SignalR) - built 2026-11-10

Branch `notification-config`. Backend contract: `docs/notification_hub.md`
(written by the backend team; live in their local Docker stack with the
Voucher Template reminder). Frontend review + requested changes:
`docs/notifications-backend-contract.md`.

**Not on the shared dev server yet (checked 2026-11-10):** `:2001` swagger has
no `/api/Notification/*`; `POST /hubs/notifications/negotiate` answers 400 like
an unknown route (`/hubs/import` answers 401). Re-probe before assuming.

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
| `sampleNotifications.js` | dev-only, in the BACKEND wire shape (goes through the adapter) |

Also: Voucher Template reminder modal got "Notify by: Email / In-app"
(`toChannelFlags`/`fromChannelFlags` in `voucherTemplate/notificationConstants.js`).
**Assumed** flags Email=1, System=2, both=3 - unconfirmed. Before this the
frontend always sent 1, so no reminder could reach the bell.
**The reminder UI itself is commented out** on `VoucherTemplateList.jsx` (the
on/off switch column, "Reminder settings" and "Send reminder now" actions;
commits b7db9f618, bb378b6c2, 20ec23f50). The modal is reachable only from the
(commented) switch's 400 path, so nobody can create a reminder from the app
today. Left off on purpose - re-enabling is the user's call. The modal change
is therefore NOT browser-tested.

## Rules / traps
- **Do not re-enable the old `NotificationToggle`** (FirstTrip Firebase): its
  listener asks for browser notification permission on every load and, if
  refused, shows an undismissable modal blocking the app.
- **Service detection:** the first inbox call answering 400/404/405/501 = this
  server has no inbox -> bell hidden, no hub (dev: sample data instead).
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
error state + hub retries, no inbox -> no hub + samples, no re-probe after
reload. Dialog/sample regression passed. eslint clean; esbuild bundle resolves;
samples absent with DEV=false. **Not verified:** the real backend (not
reachable), `npm run build`, `npm run e2e`, the reminder modal in a browser.
