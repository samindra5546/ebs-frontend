# In-App Notifications: Backend Contract

2026-11-10 · Samindra Saha (frontend)

Every module sends notifications through **one SignalR hub** and **one REST
endpoint**, and the backend alone decides who receives what. The frontend
(navbar bell, live toasts, interactive pop-up dialogs, click-to-open) is
already built against this
contract. It stays switched off until these endpoints exist, so nothing here
can break the current release.

## Architecture

```
  Accounting ───┐
  Requisition ──┤
  Asset ────────┼──► Notification service ──┬──► SignalR /hubs/notifications ──► the user's open tabs
  Bank recon ───┤    (table + hub)          │    ReceiveNotification, NotificationsRead
  Scheduled ────┘                           │
  jobs                                      └──◄ REST /api/Notification/* ◄── bell: list, unread count, mark read
```

- **One** service owns the notifications table, the hub and the REST
  endpoints. The other services only publish events to it. The browser opens
  one connection, not one per module.
- The module is a **field on the notification**, not a channel. The client
  subscribes to nothing and joins no groups.

## Hub

| Item | Contract |
|---|---|
| Path | `/hubs/notifications`, `[Authorize]` |
| Host | Open question 1. The frontend defaults to the host that already runs `/hubs/import`; it is one constant to change. |
| Auth | The same JWT as every API call. Browsers cannot set headers on a WebSocket, so the SignalR client sends it as the `access_token` query parameter: read it in `JwtBearerEvents.OnMessageReceived` for this path, exactly as `/hubs/import` already does. |
| CORS | Same as `/hubs/import`: explicit origins + `AllowCredentials`. |
| Addressing | `Clients.User(userId)`. `IUserIdProvider` must return the same id as `id` in `GET /api/User/GetUserInfobyToken` (open question 2). One user with three tabs or two devices gets it on all of them. |
| Client → server methods | **None.** If you ever need a broadcast (all users of a branch or role), add the connection to that group yourself in `OnConnectedAsync`, from the claims. The client must never name a group: that would let any user join any group. |
| Scale-out | More than one instance needs a backplane (Redis or Azure SignalR), or `Clients.User` only reaches users connected to the same instance. |

### Server → client methods

| Method | Argument | When |
|---|---|---|
| `ReceiveNotification` | one notification (shape below, identical to a list row) | right after a notification is saved |
| `NotificationsRead` | `{ "ids": ["guid"], "all": false, "unreadCount": 3 }` | after `MarkAsRead` / `MarkAllAsRead`, to **all** of that user's connections, so other tabs and devices update their badge. `unreadCount` is the user's new total. |

SignalR does not replay messages a client missed while disconnected. The
frontend therefore re-reads page 1 of the list on every connect and reconnect.
This is why the database row must exist **before** the push (see Delivery
rules).

## Notification payload

Used by `ReceiveNotification` and by every row of `GetAll`. JSON camelCase.

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | GUID | yes | Unique. The frontend de-duplicates by it. |
| `type` | string | yes | From the catalogue below, e.g. `requisition.approval_requested`. The frontend maps it to a screen. |
| `module` | string | yes | `accounting` · `requisition` · `asset` · `reconciliation` · `system` |
| `severity` | string | yes | `info` · `success` · `warning` · `error` (toast colour, dialog icon) |
| `priority` | string | yes | `low` · `normal` · `high`. See Priority and where it shows. |
| `display` | string[] | yes | Interruptions on top of the bell, **already resolved** for this user: any of `toast`, `dialog`; `[]` = bell only. |
| `title` | string | yes | One line, ready to show, max 80 characters. |
| `message` | string | yes | Plain text, max 300 characters. No HTML: it is rendered as text. |
| `referenceType` | string | no | `Voucher`, `Requisition`, `AssetAllocation`, `BankReconciliationRun` … |
| `referenceId` | GUID | per type | The id the target screen loads. Required where the catalogue says so. |
| `referenceCode` | string | no | Human code shown in the details: `REQ-2026-0142`, `JV-2026-11-0034`. |
| `branchId` | GUID | no | Branch the record belongs to. |
| `branchName` | string | no | Shown on the row. |
| `actorName` | string | no | Who caused it ("Rejected by …"). |
| `groupKey` | string | no | A newer notification with the same key **replaces** the older one in the list. For reminders, see Delivery rules. |
| `data` | object | no | Type-specific extras, e.g. `{ "count": 57, "threshold": 50 }`. |
| `createdAt` | string | yes | ISO 8601 **UTC with `Z`**: `2026-11-10T08:15:00Z`. |
| `readAt` | string \| null | yes | `null` = unread. |

**No frontend URL in the payload.** Routes belong to the frontend and get
renamed; a URL stored in old rows would break on the first rename. Send `type`
+ `referenceId`; the frontend builds the link and checks the user may open it.

## REST endpoints

All three act on the **caller's own** notifications only. Ignore ids that
belong to someone else.

| Method | Path | Input | Returns |
|---|---|---|---|
| GET | `/api/Notification/GetAll` | `PageNumber`, `PageSize` (20) | Newest first, the app's usual paged envelope **plus `unreadCount`** (below) |
| PUT | `/api/Notification/MarkAsRead` | body `{ "ids": ["guid", …] }` | 200; then push `NotificationsRead` |
| PUT | `/api/Notification/MarkAllAsRead` | none | 200; then push `NotificationsRead` with `"all": true` |

```json
{
  "data": [ { "id": "…", "type": "…", "…": "…" } ],
  "totalRecords": 134,
  "currentPageNumber": 1,
  "pageSize": 20,
  "totalPages": 7,
  "hasNextPage": true,
  "hasPreviousPage": false,
  "unreadCount": 12
}
```

`unreadCount` is the user's total unread across **all** pages: it drives the
badge without a second call.

**Do not route-permission-check these endpoints.** The axios interceptor sends
`X-Active-Route` = whichever page the user is on, and these calls happen from
every page. A check against that header would 403 on most screens (the same
problem System Health had). Authenticated user = allowed.

## Notification types

Add a type = the backend starts sending it + one entry in the frontend's
registry (`src/common/notifications/notificationTypes.js`). A type the
frontend does not know yet still shows (title, message, details); it just has
no link.

| Type | Default priority | Trigger | Recipients | `referenceId` | Opens |
|---|---|---|---|---|---|
| `voucher.unposted_threshold` | normal | Scheduled job: a branch has more than N unposted vouchers (N = 50 for now) | Users who may post in that branch (component code 2200); open question 4 | none | Voucher list, Unposted tab |
| `voucher.approval_requested` | normal | Voucher submitted for checking | Users with approve/reject (2300) in that branch | voucher id | Voucher list, Checker mode, Pending |
| `voucher.rejected` | high | Checker rejects a voucher | The voucher's maker | voucher id | Voucher list, Unposted, Rejected |
| `requisition.approval_requested` | high | Requisition reaches a stage this user approves | That stage's approver(s) | requisition id | `/requisition/approval/{id}` |
| `requisition.approved` | normal | Final approval | Creator | requisition id | `/requisition/view/{id}` |
| `requisition.rejected` | normal | Rejected at any stage | Creator | requisition id | `/requisition/view/{id}` |
| `requisition.sent_back` | high | Sent back for correction | Creator | requisition id | `/requisition/view/{id}` |
| `requisition.notified` | low | Requisition lists the user in Notify To | Notify To users | requisition id | `/requisition/view/{id}` |
| `asset.assigned` | normal | Asset allocated to an employee | The user linked to that employee (open question 5) | allocation id | Asset allocation list, if the user has that menu; otherwise details only |
| `asset.unassigned` | normal | Allocation ended or asset returned | Same | allocation id | Same |
| `bank_reconciliation.unresolved_items` | normal | Scheduled: a run still has unresolved items X hours after it finished (open question 6) | The user who ran it | run id | `/bank-run-history/{id}/details` |

Message examples, so wording stays consistent:

- `requisition.approval_requested`: title "Requisition waiting for your
  approval", message "REQ-2026-0142 - Office supplies (BDT 45,000) was sent to
  you by Rahim Uddin."
- `voucher.unposted_threshold`: title "57 vouchers are waiting to be posted",
  message "Dhaka HQ has 57 unposted vouchers, above the limit of 50."
- `requisition.sent_back`: put the approver's remark in the message.

## Priority and where it shows

The **bell always** gets every notification: it is the record and cannot be
turned off. `display` adds interruptions on top of it.

| Channel | What the user sees | Fallback for |
|---|---|---|
| bell | Row in the panel, unread badge | every notification |
| `toast` | Corner pop-up for 5 s; clicking it opens the screen | `normal` |
| `dialog` | Interactive pop-up the user must answer: **Open \<screen\>** · **Mark as read** · **Later** (stays unread) | `high` |

`low` = bell only.

**The backend resolves `display`; the frontend obeys it.** For each notification
and recipient, apply in this order (a later step overrides an earlier one):

1. **Type default** - the Default priority column above, kept in backend
   configuration, not code.
2. **Producer** - a service may set a different priority for one event, e.g.
   a requisition above a set amount, or one required by tomorrow.
3. **Company setting** (admin screen) - per type: the channels each priority
   uses, and whether users may change it (`userCanChange`).
4. **User preference** - per type: Pop-up, Toast or Bell only. Ignored for a
   type the admin locked.

Send the result as `display`. The fallback in the table above is only for a
notification that arrives without `display`.

### Configuration endpoints

| Method | Path | Input | Returns |
|---|---|---|---|
| GET | `/api/Notification/Preferences` | none | Per type for the caller: `{ type, module, label, priority, display, defaultDisplay, userCanChange }` |
| PUT | `/api/Notification/Preferences` | `[{ "type": "...", "display": ["toast"] }]` | 200. Reject a type with `userCanChange: false`. |
| GET | `/api/Notification/TypeSettings` | none | Company level, per type: `{ type, label, priority, display, userCanChange }` |
| PUT | `/api/Notification/TypeSettings` | the same list | 200. Admin only: give it a normal menu permission. |

Preferences belong to the user and are called from `/user-profile`, so like the
other notification endpoints they must not be route-permission-checked.
TypeSettings is an admin screen and is checked like any other menu.

## Delivery rules

1. **Persist, then push.** Save the row in the same transaction as the
   business change (outbox pattern), push after commit. A failed or missed push
   then loses nothing: the client picks it up from `GetAll` on its next
   (re)connect.
2. **Only the notification service talks to browsers.** Accounting,
   requisition, asset and reconciliation publish events to it (message bus or an
   internal API); they never host their own notification hub.
3. **Reminders are updated, not stacked.** Scheduled types (`voucher.unposted_threshold`,
   `bank_reconciliation.unresolved_items`) use a stable `groupKey`, e.g.
   `voucher.unposted_threshold:{userId}:{branchId}`. Each run **updates** that
   row (new count, new `createdAt`, `readAt = null`) and pushes it again; the
   bell replaces the old row. At most once a day per key. When the condition
   clears (count under the limit, items resolved), stop sending.
4. **Notify only people who can act.** Check the recipient's permission when
   choosing recipients. The frontend also checks the route before opening it
   and shows the details instead when the user lacks access, but a notification
   the user can do nothing with is noise.
5. **Never notify the actor about their own action** (a checker rejecting does
   not get "Voucher rejected").
6. **Retention:** suggest 90 days; read rows can go sooner.
7. **Firebase is not used.** The old FirstTrip push setup
   (`/api/FcmDeviceMapping/Sync`, `/api/PushNotification/GetAllByUser` on the
   admin panel) is not part of this and can be retired. SignalR reaches open
   tabs only; anything sent while the user is offline is waiting in the list at
   next login.

## What the frontend already does

- One hub connection per tab, opened after login and kept for the session.
  It retries forever (0 s, 2 s, 10 s, then every 30 s, with jitter), and the
  token is re-read on every reconnect.
- On every connect and reconnect it calls `GetAll` (page 1). Expect one call
  per tab per reconnect, plus one at page load.
- De-duplicates by `id`; a `groupKey` match replaces the older row.
- New unread notification: the badge goes up, then whatever `display` says.
  Toast: bottom-right, coloured by `severity`; clicking it marks it read and
  opens the screen.
- Dialog (`display` includes `dialog`):
  - Never shown over another dialog or an open form modal, nor while the tab is
    hidden. It waits and shows when the page is free.
  - Two or more waiting become ONE summary dialog ("3 notifications need your
    attention") whose button opens the bell.
  - Each notification interrupts at most once per browser, so a reload, a
    reconnect or a second tab does not pop it again. A reminder whose
    `createdAt` changes may pop again.
  - An unread `dialog` notification that arrived while the user was offline
    pops once at their next login, picked up from `GetAll`.
  - "Later" or Escape leaves it unread in the bell.
- Mark as read is optimistic; on an error it re-reads the list.
- Bell panel: newest first, unread highlighted, "High priority" label,
  "Mark all as read", details (reference, from, branch, exact time), "Show
  older" paging.
- Not built yet: the preferences tab on `/user-profile` and the admin
  TypeSettings screen. They wait for the configuration endpoints.
- Switched off by `NOTIFICATION_SERVICE_ENABLED` in
  `src/common/notifications/notificationConfig.js`. Hub path, method names and
  endpoint paths are all constants in that one file, so a different name on
  your side is a one-line change here.

## Open questions

1. Which service hosts the hub and the endpoints, and at what base URL?
2. Which JWT claim is the user id, and does it equal `id` from
   `GetUserInfobyToken`?
3. Branch scope: does `GetAll` return the user's notifications for **all**
   their branches (each row shows its branch), or only for the active branch
   (`X-Branch-Id`)? Frontend preference: all branches, labelled.
4. Unposted-voucher reminder: one fixed limit, or a company/branch setting? Who
   receives it: the users who post (2200), or the makers of those vouchers?
5. Assets are allocated to employees. Is every employee linked to a user
   account? If not, who should be told?
6. Bank reconciliation: how long after a run finishes does "not resolved" count?
7. Do the requisition approval/view routes take the requisition GUID as `{id}`?
8. Which types should be locked so users cannot turn the pop-up off (for
   example approvals waiting on them)?
9. Should "Later" bring a dialog back after some hours, or leave it in the bell
   only? The frontend currently leaves it in the bell.
