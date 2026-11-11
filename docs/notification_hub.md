# Notification Hub: frontend integration guide

How the frontend receives in-app ("System") notifications from the Accounting API in real time, and how it uses the inbox endpoints.

## 1. How it works

1. A notification is created, either by a schedule (for example the Voucher Template reminder) or by a feature that raises one straight away.
2. A background job delivers it. For each recipient who asked for the **System** channel, the API:
   - saves the notification to the user's **inbox** (database), then
   - **pushes** it live over SignalR to every connection that user has open.
3. The frontend shows the live push, and loads the inbox through REST when it starts and after it reconnects.

The inbox is the record of what the user has received; the live push is best-effort. A user who is offline at delivery time still sees the notification the next time the inbox is loaded.

Transport: **ASP.NET Core SignalR**. Firebase is not used.

## 2. Connection details

| Item | Value |
|---|---|
| Hub path | `/accounting/hubs/notifications` (the API runs under the `/accounting` path base) |
| Through the local gateway | `http://<host>:8000/accounting/hubs/notifications` |
| Direct to the API container | `http://<host>:4002/accounting/hubs/notifications` |
| Authentication | The user's normal login JWT, sent as the `access_token` query parameter |
| `X-Branch-Id` | Not needed for the hub |
| Client event to listen for | `ReceiveNotification` |
| Client methods to call | None (server-to-client only) |
| Groups to join | None |

### Authentication

The hub requires a logged-in user. Browsers can't set an `Authorization` header on a WebSocket, so the token goes in the URL as `?access_token=<jwt>`. The `@microsoft/signalr` client does this automatically when you give it `accessTokenFactory`; don't add the parameter to the URL yourself.

Without a valid token the connection is refused with **401**.

### Who receives what

The server sends each notification to the **user id** in the JWT. Every tab or device where that user is connected gets it, whatever branch is selected in the UI. The client doesn't subscribe to anything beyond connecting.

## 3. Client setup

Install the client:

```bash
npm install @microsoft/signalr
```

Example (TypeScript):

```ts
import * as signalR from "@microsoft/signalr";

export interface NotificationInboxItem {
  id: string;              // recipient row id: the id MarkAsRead takes
  notificationId: string;
  area: number;            // NotificationAreas value (see section 4)
  referenceId: string;     // the record the notification is about, e.g. a voucher template id
  branchId: string;
  title: string | null;
  message: string | null;
  isRead: boolean;
  readAt: string | null;
  deliveredAt: string | null;
}

const connection = new signalR.HubConnectionBuilder()
  .withUrl(`${API_BASE_URL}/accounting/hubs/notifications`, {
    // Called on every connect and reconnect: return the CURRENT token.
    accessTokenFactory: () => authStore.getAccessToken(),
  })
  .withAutomaticReconnect()
  .configureLogging(signalR.LogLevel.Warning)
  .build();

connection.on("ReceiveNotification", (item: NotificationInboxItem) => {
  notificationStore.prepend(item);
  notificationStore.incrementUnread();
  toast(item.title ?? "New notification", item.message ?? "");
});

// Pushes sent while disconnected are not replayed: reload after a reconnect.
connection.onreconnected(() => notificationStore.refresh());

export async function startNotificationHub() {
  if (connection.state !== signalR.HubConnectionState.Disconnected) return;
  await connection.start();
  await notificationStore.refresh(); // GetUnreadCount + first page of GetMyNotifications
}

export async function stopNotificationHub() {
  await connection.stop();
}
```

**When to start and stop**
- Start after login, once a token is available.
- Stop on logout. Otherwise the connection keeps receiving the previous user's notifications until it drops.
- `withAutomaticReconnect()` retries at 0 s, 2 s, 10 s and 30 s, then gives up. If the connection closes for good (`onclose`), start it again yourself, for example after a delay or when the tab regains focus.

## 4. Payload: `ReceiveNotification`

One argument, an inbox item. It has the same shape as each row of `GetMyNotifications`.

| Field | Type | Notes |
|---|---|---|
| `id` | Guid | Recipient row id. Use it for `MarkAsRead`. |
| `notificationId` | Guid | The shared notification id. Several users can have rows with the same value. |
| `area` | number | What the notification is about. Sent as a number, not a name. |
| `referenceId` | Guid | The record it refers to. Use it with `area` to link to the right page. |
| `branchId` | Guid | Branch of the record. |
| `title`, `message` | string \| null | Ready-to-show text. |
| `isRead` | bool | Always `false` on a live push. |
| `readAt` | datetime \| null | |
| `deliveredAt` | datetime \| null | Server time, UTC+6. |

Property names arrive in camelCase.

`area` values (`NotificationAreas`):

| Value | Name | Notes |
|---|---|---|
| 1 | AdminSignUp | |
| 2 | AdminSignIn | |
| 3 | AdminForgotPassword | |
| 4 | WebsiteSignUp | |
| 5 | WebsiteSignIn | |
| 6 | WebsiteForgotPassword | |
| 7 | UserDefaultPassword | |
| 8 | LockDateNotify | |
| 9 | AccountingTemplateReminder | Reminder to post a voucher from a saved Voucher Template; `referenceId` is the template id |

## 5. Inbox REST endpoints

Base path: `/accounting/api/Notification`. Unlike the hub, these are ordinary API calls and need both headers:

```
Authorization: Bearer <jwt>
X-Branch-Id: <current branch guid>
```

The inbox itself is not limited to a branch: it returns the user's notifications from **all** branches.

| Method & path | Purpose | Request | `data` in response |
|---|---|---|---|
| `GET GetMyNotifications` | Paged inbox, newest first | Query: `pageNumber` (default 1), `pageSize` (default 10), `isRead` (omit = all, `false` = unread only, `true` = read only) | Paged list of inbox items (section 4) |
| `GET GetUnreadCount` | Badge number | — | `{ "unreadCount": n }` |
| `PATCH MarkAsRead` | Mark items read | Body `{ "ids": ["<inbox item id>", ...] }`, 1–500 ids | `{ "unreadCount": n }` (the new count) |
| `PATCH MarkAllAsRead` | Mark everything read | — | `{ "unreadCount": 0 }` |

All responses use the standard envelope `{ statusCode, message, data, details }`. A bad `MarkAsRead` body returns 400 with the validation message.

**`MarkAsRead` takes the inbox item `id`, not `notificationId`.**

Read state is not pushed to other tabs. If the user marks items read in one tab, other tabs show the change only after they reload the inbox or count.

## 6. Recommended flow

```
login
  └─ startNotificationHub()
       ├─ connection.start()
       └─ refresh(): GET GetUnreadCount, GET GetMyNotifications?pageNumber=1

ReceiveNotification ─► prepend to list, unread + 1, show toast

open notification panel ─► GET GetMyNotifications (paging)
click item ─► PATCH MarkAsRead { ids: [item.id] } ─► set badge from response unreadCount
          └─► navigate using area + referenceId
"mark all read" ─► PATCH MarkAllAsRead

reconnected ─► refresh()
logout ─► stopNotificationHub()
```

## 7. Troubleshooting

| Symptom | Likely cause |
|---|---|
| 401 on connect / negotiate | Token missing or expired; `accessTokenFactory` returned a stale token. |
| 404 on `/hubs/notifications/negotiate` | Missing the `/accounting` path base in the URL. |
| Browser reports a CORS error on connect | Usually the gateway returned 502/504 (the API is down or restarting). Gateway error pages carry no CORS headers, so the browser shows them as CORS failures. Check `docker compose ps` / `logs accounting`. |
| Connected but nothing arrives | The schedule's *Notify By* doesn't include System (it is Email only), the user is not active, or the API runs several instances (see below). Check the inbox endpoint: if the item is there, the save worked and only the push was missed. |
| Duplicate toasts | `start()` was called more than once or several connections were built; keep one connection per tab. |
| `area` shows a number | Expected: map it with the table in section 4. |

**More than one API instance.** The hub has no backplane (no Redis or Azure SignalR). A push reaches only clients connected to the instance that delivered the notification. With a single API container, as in the local Docker stack, this doesn't matter. Behind a load balancer with several instances, live pushes become unreliable until a backplane is added. The inbox stays correct either way.

## 8. Server-side reference

| Concern | Location |
|---|---|
| Hub class and path | `Accounting.Application/Services/Common/Notifications/NotificationHub.cs` |
| Hub mapping | `src/Host/USBFintech.WebAPI/Program.cs` (`MapHub`) |
| Token from `access_token` | `Accounting.Infrastructure/Helper/Extensions/AuthenticationServiceExtension.cs` (`OnMessageReceived`) |
| Push sender | `Accounting.Application/Services/Common/Notifications/SystemNotificationChannelSender.cs` |
| Client contract | `INotificationClient.ReceiveNotification` in `Accounting.Application/Interfaces/Common/Notifications/INotificationService.cs` |
| Payload DTO | `NotificationInboxItemDto` in `Accounting.Application/Dto/Common/Notifications/NotificationDtos.cs` |
| Inbox endpoints | `src/Host/USBFintech.WebAPI/Controllers/Accounting/Common/NotificationController.cs` |
| `X-Branch-Id` exemption for the hub | `GloballyAllowedHttpPath.NotificationHubUrl` in `Accounting.Application/Helper/AccCommonMethods.cs` |
