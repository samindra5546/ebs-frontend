# Notifications for every module: what the backend sends

2026-11-10 · Samindra Saha (frontend)

The bell works end to end against the local Docker stack with the Voucher
Template reminder. This is the push it received:

```json
{
  "id": "962ff214-3124-41e2-946e-3326afa264cf",
  "notificationId": "47f4af75-9081-4535-ae6d-6112fe9c3941",
  "area": 9,
  "referenceId": "79271978-1ff3-4f76-9c33-7006c791353a",
  "branchId": "bb67d2f8-bb27-411a-9075-41f1d755ee7d",
  "title": "Reminder: post the voucher for template Template_1",
  "message": "Post the voucher for template 'Template_1' (due 10 Nov 2026).",
  "isRead": false,
  "readAt": null,
  "deliveredAt": "2026-11-10T15:00:02.0374866Z"
}
```

It carries no priority, so the frontend cannot tell an urgent notification from
a routine one. It falls back to its own default per area, and an area it does
not know yet shows as a plain System notification.

This document lists what each notification needs so that one hub, one inbox
and one bell can serve Accounting, Requisition, Asset and Bank Reconciliation.
Most of it is new fields on the existing `NotificationInboxItemDto`. The
frontend already reads all of them.

## 1. The payload

Use the same DTO for the hub push (`ReceiveNotification`) and for each row of
`GetMyNotifications`.

| Field | Type | Status | Meaning |
|---|---|---|---|
| `id` | uuid | sent | Inbox row id, one per recipient. `MarkAsRead` takes these ids. |
| `notificationId` | uuid | sent | The notification shared by all its recipients. |
| `area` | int | sent | `NotificationAreas` value. |
| `areaName` | string | **new, required** | The enum name, e.g. `"RequisitionApprovalRequested"`. The frontend keys everything by name, so a number added later does not need a frontend release to be recognised. |
| `module` | string | **new, required** | `accounting`, `requisition`, `asset`, `reconciliation` or `system`. Picks the icon and the module label in the bell. |
| `priority` | int | **new, required** | `NotificationPriority`, see section 2. |
| `display` | int | **new** | `NotificationDisplay` flags, resolved for this recipient, see section 3. When it is missing the frontend derives it from `priority`. |
| `severity` | int | new, optional | `NotificationSeverity`: the toast colour and dialog icon. Default Info. |
| `referenceId` | uuid | sent | The record the notification is about (template, requisition, run). |
| `referenceCode` | string | new, optional | Its human code, e.g. `"REQ-2026-0142"`. Shown as "Reference". |
| `branchId` | uuid | sent | The branch the record belongs to. |
| `branchName` | string | new, optional | Shown on the row. Without it the frontend looks the id up in the user's own branches. |
| `title` | string | sent | One line, plain text, ready to show. |
| `message` | string | sent | Plain text, ready to show. Put any remark here, e.g. the reason a requisition was sent back. |
| `actorName` | string | new, optional | Who caused it ("Rahim Uddin"). Shown as "From". |
| `data` | object | new, optional | Extra values for one area, listed per area in section 4. A JSON object, or a JSON string of one. |
| `groupKey` | string | new, optional | See section 5. |
| `isRead`, `readAt` | bool, datetime | sent | |
| `deliveredAt` | datetime | sent | **Keep it as UTC with `Z`, as in the push above.** `notification_hub.md` says UTC+6 without an offset; please correct the document, not the value. Same for `readAt`. |

Do **not** send a frontend URL. Send what the notification is about (`areaName`
+ `referenceId` + `data`); the frontend decides which screen opens. Routes are
the frontend's to rename, and a URL stored in old inbox rows would break.

The frontend ignores fields it does not know, so new fields can be added at
any time.

Target shape, for a requisition sent for approval:

```json
{
  "id": "5b0d6c1e-8f0a-4c8e-9d64-2f1f3a7c9e10",
  "notificationId": "a3e1f7d2-1b4c-4f0e-8a2d-6c9b0e5f7a31",
  "area": 10,
  "areaName": "RequisitionApprovalRequested",
  "module": "requisition",
  "priority": 3,
  "display": 2,
  "severity": 1,
  "referenceId": "0d7e4b2a-6c1f-4a8e-9b3d-5f2c1e8a7d40",
  "referenceCode": "REQ-2026-0142",
  "branchId": "bb67d2f8-bb27-411a-9075-41f1d755ee7d",
  "branchName": "Dhaka HQ",
  "title": "Requisition waiting for your approval",
  "message": "REQ-2026-0142 - Office supplies for Q4 (BDT 45,000), required by 12 Nov 2026.",
  "actorName": "Rahim Uddin",
  "data": null,
  "groupKey": null,
  "isRead": false,
  "readAt": null,
  "deliveredAt": "2026-11-10T15:00:02.0374866Z"
}
```

## 2. Enums

Integers, like `area` and `channels` today. If `JsonStringEnumConverter` is
switched on, the frontend accepts the names too (`"High"`, `"Toast, Dialog"`,
camelCase or PascalCase).

```csharp
public enum NotificationPriority { Low = 1, Normal = 2, High = 3 }

[Flags]
public enum NotificationDisplay { None = 0, Toast = 1, Dialog = 2 }   // None = bell only

public enum NotificationSeverity { Info = 1, Success = 2, Warning = 3, Error = 4 }
```

## 3. Priority and display

The bell receives every notification, always. `display` adds interruptions on
top of it:

| `display` | What the user sees | Default for |
|---|---|---|
| 0 None | Badge and a row in the bell | Low |
| 1 Toast | Also a corner pop-up for 5 s; clicking it opens the screen | Normal |
| 2 Dialog | Also a pop-up the user must answer: Open, Mark as read, or Later | High |
| 3 Toast + Dialog | Both | - |

`priority` says how important the notification is (high ones get a "High
priority" label in the bell). `display` says how it interrupts this recipient.
They are separate because a user or company may change one without the other.

**Resolve `display` per recipient on the backend**, a later step overriding an
earlier one:

1. **Area default**: the priority and display in the table in section 4, kept
   as configuration, not code.
2. **The sending feature**: may raise the priority of one event, e.g. a
   requisition above an amount, or one required by tomorrow.
3. **Company setting**: per area, the display for each priority, and whether
   users may change it.
4. **User preference**: per area, Dialog, Toast or Bell only. Ignored for an
   area the company has locked.

`NotificationChannel` stays as it is. Email and System decide whether a
notification reaches the inbox at all; `display` only decides how a System one
interrupts.

On the frontend a dialog never opens over another dialog or a modal window,
waits while the tab is hidden, and pops at most once per notification per
browser. Several waiting dialogs become one summary. An unread Dialog
notification that arrived while the user was offline pops once at their next
login.

**Configuration endpoints** (needed for steps 3 and 4; the frontend screens
follow once these exist):

| Method | Path | Input | Returns |
|---|---|---|---|
| GET | `/api/Notification/AreaSettings` | none | Per area: `{ areaName, label, module, priority, display, userCanChange }` |
| PUT | `/api/Notification/AreaSettings` | the same list | 200. Admin only, normal menu permission. |
| GET | `/api/Notification/Preferences` | none | Per area, for the caller: `{ areaName, label, module, priority, display, defaultDisplay, userCanChange }` |
| PUT | `/api/Notification/Preferences` | `[{ "areaName": "...", "display": 1 }]` | 200. Reject an area with `userCanChange: false`. |

## 4. Areas for every module

The numbers are yours to choose. `area` 8 and 9 exist today; the rest are
proposed. 1-7 (sign-up, sign-in, passwords) are e-mail only; if one ever
reaches the inbox, send it with `module: "system"`.

| `areaName` | `module` | Default priority | Trigger | Recipients | `referenceId` | `data` | Opens |
|---|---|---|---|---|---|---|---|
| `AccountingTemplateReminder` (9) | accounting | Normal | Schedule | Schedule targets | template id | `{ "voucherCategoryId", "templateName" }` | Single voucher with the template loaded |
| `LockDateNotify` (8) | accounting | Normal | (existing) | (existing) | - | - | Nothing yet: which page should it open? |
| `VoucherUnpostedThreshold` | accounting | Normal | Scheduled: a branch has more than N unposted vouchers (N = 50) | Users who may post in that branch (component code 2200) | - | - | Voucher list, Unposted |
| `VoucherApprovalRequested` | accounting | Normal | Voucher submitted for checking | Users with approve/reject (2300) in that branch | voucher id | - | Voucher list, Checker mode, Pending |
| `VoucherRejected` | accounting | High | Checker rejects | The voucher's maker | voucher id | - | Voucher list, Unposted, Rejected |
| `RequisitionApprovalRequested` | requisition | High | Reaches a stage this user approves | That stage's approver(s) | requisition id | - | Requisition approval |
| `RequisitionApproved` | requisition | Normal | Final approval | Creator | requisition id | - | Requisition view |
| `RequisitionRejected` | requisition | Normal | Rejected at any stage | Creator | requisition id | - | Requisition view |
| `RequisitionSentBack` | requisition | High | Sent back for correction | Creator | requisition id | - | Requisition view |
| `RequisitionNotified` | requisition | Low | Listed in Notify To | Notify To users | requisition id | - | Requisition view |
| `AssetAssigned` | asset | Normal | Asset allocated to an employee | That employee's user account | allocation id | - | Asset allocation list |
| `AssetUnassigned` | asset | Normal | Allocation ended | Same | allocation id | - | Asset allocation list |
| `BankReconciliationUnresolved` | reconciliation | Normal | Scheduled: a run still has unresolved items X hours after it finished | The user who ran it | run id | - | Bank run details |

**Template reminder `data`:** the single voucher clears a loaded template when
its voucher type changes, so opening the template needs the type up front.
Today the frontend fetches `AccountingTemplate/Get/{id}` on every click to get
it. With `voucherCategoryId` in `data` it opens directly, with no extra request.

**Adding an area later:** with `areaName`, `module`, `priority`, `title` and
`message` in the payload, a new area shows correctly in the bell, toast and
dialog with no frontend change. Only the link to a screen needs one frontend
entry, and until then the row shows its details without a link.

## 5. Recipients, branches and repeats

- **One inbox row per recipient**, pushed with `Clients.User(userId)`. The
  frontend joins no groups, so nothing changes per module.
- **All branches, labelled.** The bell shows the user's notifications from
  every branch and says so when a row belongs to a branch other than the active
  one. Fill `branchId` with the record's own branch.
- **`groupKey` for reminders that repeat.** A reminder that is re-sent (the
  unposted-voucher count, an unresolved run) should replace the user's earlier
  row instead of stacking a new one each day. Give it a stable key, e.g.
  `VoucherUnposted:<branchId>`. On a push, the frontend replaces the row with
  the same `groupKey`. **`GetMyNotifications` should also return only the
  newest row per `groupKey`**, or a reload brings the old ones back.

## 6. One hub for every module

- Keep the hub and the inbox in the Accounting API. The Requisition service and
  any other service create notifications through it, with an internal
  endpoint or a queue, rather than running hubs of their own. The browser
  keeps one connection however many modules notify.
- A suggested internal contract. Targets reuse `NotificationScheduleTargetDto`,
  which the reminder schedule already uses:

  ```json
  {
    "areaName": "RequisitionApprovalRequested",
    "priority": 3,
    "branchId": "bb67d2f8-bb27-411a-9075-41f1d755ee7d",
    "referenceId": "0d7e4b2a-6c1f-4a8e-9b3d-5f2c1e8a7d40",
    "referenceCode": "REQ-2026-0142",
    "title": "Requisition waiting for your approval",
    "message": "REQ-2026-0142 - Office supplies for Q4 (BDT 45,000), required by 12 Nov 2026.",
    "actorName": "Rahim Uddin",
    "data": null,
    "groupKey": null,
    "targets": [{ "targetType": 1, "userId": "6f1c2d3e-4a5b-4c6d-8e7f-9a0b1c2d3e4f" }]
  }
  ```

  `priority` is optional (area default when omitted). The Accounting API then
  expands the targets to users, applies channels and `display` per recipient
  (section 3), writes the inbox rows and pushes.
- **Push read state.** After `MarkAsRead` / `MarkAllAsRead`, send
  `NotificationsRead` to that user's other connections:
  `{ "ids": ["..."], "all": false, "unreadCount": 3 }`. The frontend already
  listens for it. Other tabs of the same browser are already kept in step.
- **Route permission.** The bell calls the inbox endpoints from every page, and
  every request carries `X-Active-Route` = the page the user is on (empty on the
  landing page). Exempt `/api/Notification/*` from the route/menu permission
  check, as `GloballyAllowedHttpPath.NotificationHubUrl` exempts the hub from
  `X-Branch-Id`. The `Preferences` endpoints need the same exemption.
- **Backplane** before running more than one API instance, as
  `notification_hub.md` already notes.

## 7. Checklist

| # | Change | Why |
|---|---|---|
| 1 | `areaName`, `module`, `priority` on every notification | Priority is ignored today; new areas show as System |
| 2 | `display`, resolved per recipient (section 3) | Lets company and user settings decide toast / dialog |
| 3 | Exempt `/api/Notification/*` from the route permission check | Otherwise the bell fails on pages a role cannot open |
| 4 | `data: { voucherCategoryId, templateName }` on the template reminder | Opens the voucher without an extra request |
| 5 | Areas from section 4, published through the Accounting hub | Requisition, Asset and Reconciliation notifications |
| 6 | `groupKey` for repeating reminders, newest only in the inbox | No stacking of daily reminders |
| 7 | `NotificationsRead` push | Badge stays right on the user's other devices |
| 8 | Optional `referenceCode`, `branchName`, `actorName`, `severity` | Fuller details in the bell |
| 9 | `AreaSettings` / `Preferences` endpoints | Company and user configuration |
| 10 | Deploy to the shared dev server; backplane before scaling out | Today it runs only on the local Docker stack |

## Open questions

1. Which page should `LockDateNotify` open?
2. Unposted-voucher reminder: a fixed limit or a company/branch setting, and
   who receives it: the users who post (2200), or the makers of those vouchers?
3. Assets are allocated to employees. Is every employee linked to a user
   account? If not, who should be told?
4. Bank reconciliation: how long after a run finishes does "unresolved" count?
5. Which areas should the company be able to lock, so users cannot turn the
   dialog off?
6. Should "Later" bring a dialog back after some hours? Today it stays in the
   bell only.
