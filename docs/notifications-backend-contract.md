# Notifications: frontend review of `notification_hub.md`

2026-11-10 · Samindra Saha (frontend)

> **The payload and the all-module requirements are now in
> [`notification-payload-spec.md`](notification-payload-spec.md)**, written
> after the first live push. Share that one. This file stays as the record of
> the deployment checks (items 1-4). Item 10 is resolved: pushes now carry
> `deliveredAt` in UTC with `Z`.

The frontend now runs on [`notification_hub.md`](notification_hub.md) as
written: the hub, the four inbox endpoints, and `area` mapped to screens. It was
tested against a mock that follows the document exactly, including the SignalR
protocol itself. Items 1-4 below block it on our servers (2 and 4 are now
settled; 1 is done on the local Docker stack only). Items 5-9 are what
the same hub needs to serve every module, not only the Voucher Template
reminder. The frontend side for all of them is already built.

## What already works on the frontend

| Area | Behaviour |
|---|---|
| Hub | One connection per tab to `<accounting base>/hubs/notifications`, `accessTokenFactory` re-read on every reconnect, listens to `ReceiveNotification`, invokes nothing, joins no group. Reconnects forever (0, 2, 10, then every 30 s), and also retries a failed first `start()`. |
| Inbox | `GetMyNotifications?pageNumber=1&pageSize=20` + `GetUnreadCount` on load and after every connect or reconnect; "Show older" pages through. |
| Mark read | `PATCH MarkAsRead { "ids": [<inbox item id>] }` and `PATCH MarkAllAsRead`; the badge takes `unreadCount` from the response. |
| `area` | 1-9 mapped by name. 9 (AccountingTemplateReminder) opens the single voucher with that template loaded. An unknown number still shows, as a System notification without a link. |
| Branches | All branches shown, each row labelled with its branch. A row from another branch says so before the user opens it. |
| Read state across tabs | Tabs of one browser update each other at once (no request). Other devices catch up on their next reload or reconnect (item 9). |
| Logout | Full page reload, which closes the connection. |
| No inbox on a server | The first inbox call answering 400/404 hides the bell and opens no hub connection, so a deployment without this backend shows nothing broken. Checked once per browser session. |

## 1-4. Needed before it works on our servers

1. **Deploy to the shared dev server.** Running on the local Docker stack at
   `http://10.70.33.153:8000/accounting` (checked 2026-11-10): the inbox
   routes, `MarkAsRead`, `MarkAllAsRead` and `POST /hubs/notifications/negotiate`
   all answer 401 without a token, and unknown routes answer 400, so they are
   all there. Still missing on the shared dev server `http://10.70.57.91:2001`:
   swagger lists no `/api/Notification/*` and the hub answers 400.
2. **Path base.** Works as documented. With the frontend's accounting and
   socket base URLs both set to `http://10.70.33.153:8000/accounting`, every
   accounting call and the hub go through the gateway. Please confirm the base
   URL for each environment (dev, QA, UAT, production), since changing it
   affects every accounting call, not only notifications.
3. **Route permission on the inbox endpoints.** The bell calls them from every
   page, and our axios interceptor sends `X-Active-Route` = the page the user is
   on (empty on the landing page, `user-profile` on the profile page). Exempt
   `/api/Notification/*` from the route/menu permission check, the same way
   `GloballyAllowedHttpPath.NotificationHubUrl` exempts the hub from
   `X-Branch-Id`.
4. **`NotificationChannel` values.** Resolved 2026-11-10. Swagger lists 0-3,
   and the Voucher Template reminder modal now offers the channels from
   `GET /api/CommonDropdown/GetDropdownForNotificationChannels` and sends the
   backend's value in `SaveNotification.channels`: None = 0, All = 1,
   Email = 2, System = 3. It is not a flags enum, so ticking Email and System
   sends All. (Corrected 2026-11-29: the frontend had sent Email 1 / System 2 /
   All 3, which the backend read as All / Email / System.)

## 5-9. Needed to use it for every module

5. **One hub for all modules.** Keep the hub and the inbox in the Accounting
   API. The Requisition, Asset and Reconciliation services should create
   notifications through it (an internal endpoint or a queue), not run hubs of
   their own. The browser keeps one connection however many modules notify.
6. **New `NotificationAreas` values**, one per kind of notification in the
   table below. The frontend already handles them under these names; the
   numbers are yours to choose.
7. **Send `areaName` beside `area`** (the enum name, e.g.
   `"AccountingTemplateReminder"`). The frontend keys everything by the name.
   Until then it keeps its own copy of the number list, which goes stale each
   time an area is added.
8. **`priority` and `display` on each inbox item.** `priority`: `low`,
   `normal`, `high`. `display`: the interruptions to show on top of the bell,
   resolved for that recipient: `[]`, `["toast"]`, `["dialog"]` or both. See
   "Priority and where it shows". Until they are sent, the frontend uses the
   default priority per area from the table below.
9. **Push read state.** After `MarkAsRead` / `MarkAllAsRead`, send
   `NotificationsRead { "ids": [...], "all": false, "unreadCount": 3 }` to that
   user's connections. The frontend already listens for it. This covers other
   devices; tabs of the same browser are already handled.

## 10-14. Smaller improvements

10. **Timestamps with an offset.** `deliveredAt` is UTC+6 wall time without an
    offset, which a browser elsewhere reads as its own local time. Send
    `DateTimeOffset` (`2026-11-10T14:30:00+06:00`) or UTC with `Z`. Meanwhile
    the frontend reads an offset-less time as +06:00.
11. **The paged shape of `GetMyNotifications`.** The document says "paged
    list". The frontend accepts `{ data: [...], hasNextPage }`, or
    `{ data | items: [...], currentPageNumber, totalPages }`, or a bare array.
    Please confirm which one it is.
12. **Template reminder link.** To open the voucher with the template loaded,
    the frontend needs the template's voucher type; picking it after loading
    clears the template. It reads `voucherCategoryId` from
    `GET /api/AccountingTemplate/Get/{id}` on click, and opens the template
    list when that is missing. Please return `voucherCategoryId` there, or put
    it in the notification itself (item 13's `data`).
13. **Optional display fields:** `referenceCode` ("REQ-2026-0142"),
    `actorName`, `severity` (`info` / `success` / `warning` / `error`), `data`
    (type-specific extras) and `groupKey`: a reminder sent again with the same
    key replaces its earlier row instead of stacking.
14. **Backplane** before running more than one API instance, as the document
    already notes.

## Proposed areas

| `areaName` | Default priority | Trigger | Recipients | `referenceId` | Opens |
|---|---|---|---|---|---|
| `AccountingTemplateReminder` (9, live) | normal | Schedule | Schedule targets | template id | Single voucher with the template loaded |
| `LockDateNotify` (8, live) | normal | (backend) | (backend) | - | No link yet: which page should it open? |
| `VoucherUnpostedThreshold` | normal | Scheduled: a branch has more than N unposted vouchers (N = 50) | Users who may post there (component code 2200) | - | Voucher list, Unposted |
| `VoucherApprovalRequested` | normal | Voucher submitted for checking | Users with approve/reject (2300) in that branch | voucher id | Voucher list, Checker mode, Pending |
| `VoucherRejected` | high | Checker rejects | The voucher's maker | voucher id | Voucher list, Unposted, Rejected |
| `RequisitionApprovalRequested` | high | Reaches a stage this user approves | That stage's approver(s) | requisition id | Requisition approval |
| `RequisitionApproved` | normal | Final approval | Creator | requisition id | Requisition view |
| `RequisitionRejected` | normal | Rejected at any stage | Creator | requisition id | Requisition view |
| `RequisitionSentBack` | high | Sent back for correction | Creator | requisition id | Requisition view |
| `RequisitionNotified` | low | Listed in Notify To | Notify To users | requisition id | Requisition view |
| `AssetAssigned` | normal | Asset allocated to an employee | That employee's user account | allocation id | Asset allocation list |
| `AssetUnassigned` | normal | Allocation ended | Same | allocation id | Asset allocation list |
| `BankReconciliationUnresolved` | normal | Scheduled: a run still has unresolved items X hours after it finished | The user who ran it | run id | Bank run details |

Write `title` and `message` ready to show. Put a remark (for example the
reason a requisition was sent back) in the message.

## Priority and where it shows

The bell always gets every notification and cannot be turned off.
`display` adds interruptions on top of it:

| `display` | What the user sees | Default for |
|---|---|---|
| `[]` | Bell only: badge and a row in the panel | `low` |
| `["toast"]` | A corner pop-up for 5 s; clicking it opens the screen | `normal` |
| `["dialog"]` | A pop-up the user must answer: Open, Mark as read, or Later (stays unread) | `high` |

A dialog never opens over another dialog or a form, waits while the tab is
hidden, pops at most once per notification per browser, and several waiting
become one summary. An unread `dialog` notification that arrived while the user
was offline pops once at their next login.

**Who decides.** Resolve per recipient, in this order, a later step overriding
an earlier one, and send the result as `priority` and `display`:

1. **Area default**: the table above, kept as configuration, not code.
2. **The sending feature**: may raise one event's priority, e.g. a requisition
   above a set amount, or one required by tomorrow.
3. **Company setting**: per area, the channels each priority uses, and whether
   users may change it.
4. **User preference**: per area, Pop-up, Toast or Bell only. Ignored for an
   area the company locked.

This fits next to the existing `NotificationChannel`: Email and System decide
whether a notification reaches the inbox at all; `display` decides how a System
notification interrupts.

**Configuration endpoints** (frontend screens follow once these exist):

| Method | Path | Input | Returns |
|---|---|---|---|
| GET | `/api/Notification/Preferences` | none | Per area for the caller: `{ areaName, label, priority, display, defaultDisplay, userCanChange }` |
| PUT | `/api/Notification/Preferences` | `[{ "areaName": "...", "display": ["toast"] }]` | 200; reject an area with `userCanChange: false` |
| GET | `/api/Notification/AreaSettings` | none | Company level, per area: `{ areaName, label, priority, display, userCanChange }` |
| PUT | `/api/Notification/AreaSettings` | the same list | 200; admin only, normal menu permission |

`Preferences` is called from the profile page, so like the inbox it must not be
route-permission-checked.

## Open questions

1. Which page should `LockDateNotify` open?
2. Unposted-voucher reminder: a fixed limit or a company/branch setting, and
   who receives it: the users who post (2200), or the makers of those vouchers?
3. Assets are allocated to employees. Is every employee linked to a user
   account? If not, who should be told?
4. Bank reconciliation: how long after a run finishes does "unresolved" count?
5. Which areas should be locked so users cannot turn the pop-up off?
6. Should "Later" bring a dialog back after some hours? Today it stays in the
   bell only.
