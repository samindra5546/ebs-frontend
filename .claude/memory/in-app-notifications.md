# In-app notifications (navbar bell, SignalR) - built 2026-11-10, backend pending

Branch `notification-config`. Frontend built ahead of the backend; the
contract handed to the backend team is `docs/notifications-backend-contract.md`.

## Files - `src/common/notifications/`
| File | Role |
|---|---|
| `notificationConfig.js` | ON/OFF switch (`NOTIFICATION_SERVICE_ENABLED`, false), dev sample mode, hub path, method names, endpoint paths. A backend rename = one line here |
| `notificationApi.js` | own axios instance + `tokenInterceptorInjection` (NOT accounting `useGET`: it Swals on 403, and this runs on every page) |
| `useNotificationHub.js` | ONE SignalR connection; retries forever (SignalR's default gives up after ~42s); also retries a failed FIRST `start()`, which automatic reconnect does not cover |
| `notificationReducer.js` | dedupe by `id`, `groupKey` replaces the older row, server `unreadCount` wins |
| `NotificationProvider.jsx` | mounted in `AuthorizedOutlet` OUTSIDE `key={pathname}` (one connection per session); toasts bottom-right |
| `notificationTypes.js` | `type` -> module (icon/tone) + target route. Backend sends type + `referenceId`, never a URL |
| `NotificationBell.jsx` (+ `.module.css`) | systray bell in `OdooNavbar.jsx`; returns null unless enabled or dev sample mode |
| `sampleNotifications.js` | dev-only; dynamic import behind `import.meta.env.DEV` (verified: compiled away with DEV=false) |
| `notificationDialog.js` (+ `.css`) | interactive SweetAlert for `display: ['dialog']` (high priority by default): queue, gates, summary, once-per-browser |

## Priority and where it shows (added 2026-11-10, user request)
- Payload carries `priority` (`low`/`normal`/`high`) and `display` (`toast`,
  `dialog`; bell always). The BACKEND resolves `display` (type default ->
  producer -> company TypeSettings -> user Preferences unless locked);
  `resolveDisplay` only falls back to `DEFAULT_DISPLAY_BY_PRIORITY` when
  `display` is absent. Preferences/TypeSettings screens NOT built (wait for
  endpoints; contract has them).
- Dialog rules, all load-bearing:
  - **Never `Swal.fire` over another Swal.** It REPLACES the open one and
    resolves that one's promise as dismissed, silently cancelling e.g. a
    delete confirm. The queue waits on `Swal.isVisible()`.
  - Never over `.modal.show`: react-bootstrap's focus enforcement steals focus
    back from the Swal.
  - Waits while `document.visibilityState === 'hidden'`.
  - 2+ waiting = one summary; its button opens the bell, which is why the
    panel's open state lives in the provider (`isPanelOpen`).
  - Seen-once per browser in localStorage `usb.notifications.dialogSeen.<userId>`,
    keyed by id (`id:createdAt` for a `groupKey` reminder, so an update may
    re-pop). An unread dialog item from `GetAll` pops once at next login.
  - Title/message are backend text: `titleText` + escaped `html`, never raw.
  - The app paints every `.swal2-cancel` red with `!important` (0-1-0 light,
    0-3-0 dark). "Later" is overridden at 0-4-0 in `notificationDialog.css`,
    imported by the dialog module so it loads in either shell.

## Rules
- **Do not re-enable the old `NotificationToggle`** (FirstTrip Firebase). Its
  `PushNotificationListener` requests browser notification permission on every
  load and, if refused, shows a modal that cannot be closed and blocks the
  whole app. It also registers FirstTrip's Firebase project and posts to the
  admin-panel backend. Still commented out in `OdooNavbar.jsx` / `Header.jsx`.
- No client-side channels or groups: the backend addresses users with
  `Clients.User`. A client-invoked `joinGroup` (as `/hubs/import` uses for
  upload sessions) would let any user join any group.
- SignalR does not replay: the provider re-reads `GetAll` page 1 on every
  (re)connect, plus once at mount.
- A target route the user lacks (`isActionValidForUser`) = no link; the row
  shows details instead of landing on Unauthorized.
- Voucher targets reuse `voucherListPreset` (as `UnpostedVoucherAlert` does).
  The preset applies once per mount, so opening one while already on
  `/voucher-list` does not re-apply it.
- Escape/focus trap: a control that unmounts or becomes `disabled` while
  focused drops focus to `<body>`, and react-bootstrap only honours Escape from
  inside the dropdown. The tick refocuses the row first; Mark all uses
  `aria-disabled`.
- Only the Odoo shell renders the bell; the sidebar `Header.jsx` does not.

## Verified (2026-11-10)
Reducer 11/11 in node. Real Chromium against the user's own `vite --host` on
:3000, backend fully mocked: badge, 6 rows, details + no-access note,
mark read keeps the panel open, Escape after mark/mark-all, live sample arrival
toast + badge, open -> `/requisition/approval/<id>`, dark mode, 390px (8px
gutter, no x-scroll), no console errors. eslint clean. Dialogs, same setup:
pops at load, Later keeps it unread, no re-pop after reload, normal arrival =
toast only, waits behind a Swal and behind `.modal.show`, Open navigates,
2 waiting -> summary -> opens bell, Later neutral in both themes.
**Not verified:** a real hub (none exists yet), `npm run build`,
`npm run e2e`. e2e's `confirmDialog()` clicks the first `.swal2-confirm` on
screen, so once the service is ON in a test env, a notification dialog could
be clicked by a spec.
