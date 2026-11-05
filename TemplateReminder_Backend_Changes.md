# Template Reminder: Backend Change Request

**Feature:** Voucher Template, reminder settings (Task 159596 follow-up)
**Scope:** `AccountingTemplate/*Notification*`, `NotificationGroup/RoleDropdown`, `User/DropdownForUsers`
**Checked against:** swagger `http://10.70.57.91:2001/swagger/v1/swagger.json` (2026-11-05)

---

## 1. Summary

The reminder modal is changing in two ways.

**Notify To** now works as a cascade.

1. **Branch** checkbox: all users of that branch.
   - Multi-branch company: the user picks one branch from a dropdown.
   - Single-branch company: the current branch, with no dropdown.
2. **Role** checkbox, available once a branch is set: all users of that role **inside the chosen branch**. One role, and the role list is filtered by branch.
3. **Users**: a multi-select of specific users, filtered by the chosen branch and (if checked) role.
4. **Notification Group**: one or more groups, independent of the rows above.

The **most specific selection wins**, and the frontend sends only that level:

| User selects            | Recipients                                             | Targets sent                                      |
| ----------------------- | ------------------------------------------------------ | ------------------------------------------------- |
| Branch                  | every active user of the branch                        | `{ targetType: 2, branchId }`                     |
| Branch + Role           | active users of that role in that branch               | `{ targetType: 4, roleId, branchId }`             |
| Branch (+ Role) + Users | only the picked users                                  | `{ targetType: 1, userId }` for each              |
| Notification Group(s)   | members of each group, sent alongside any of the above | `{ targetType: 3, notificationGroupId }` for each |

**When** supports three schedules.

| Case    | UI                                           | Example                              |
| ------- | -------------------------------------------- | ------------------------------------ |
| Once    | Repeat off → date + time                     | 15 May 2026, 12:00                   |
| Monthly | Repeat on, "Every month" → day + time        | every month on the 5th (office rent) |
| Yearly  | Repeat on, "Every year" → month + day + time | every 15 May (year close)            |

None of this can be saved today. `NotificationScheduleSaveDto` and `NotificationScheduleTargetDto` both use `additionalProperties: false`, and there are no fields for month, once-date or branch.

---

## 2. `NotificationFrequency` enum

Today the enum is `[1, 2, 3]` and only `1` (Monthly) is used.

| Value | Name        | Required fields                    |
| ----- | ----------- | ---------------------------------- |
| 1     | **Once**    | `onceDate`, `timeOfDay`            |
| 2     | **Monthly** | `dayOfMonth`, `timeOfDay`          |
| 3     | **Yearly**  | `month`, `dayOfMonth`, `timeOfDay` |

> ⚠ **Data migration required.** Existing schedules are stored with `frequency = 1`, which currently means _Monthly_. Under the new meaning they would become _Once_. Before (or together with) this release, migrate every existing row from `frequency = 1` to `frequency = 2`.
>
> If you'd rather keep 1 = Monthly, tell us the final numbering and we'll change one constant on the frontend.

---

## 3. `NotificationScheduleSaveDto` (`PUT AccountingTemplate/SaveNotification`)

New fields are marked **NEW**.

| Field              | Type                        | Rule                                               |
| ------------------ | --------------------------- | -------------------------------------------------- |
| `referenceId`      | uuid                        | required (unchanged)                               |
| `isEnabled`        | bool                        | unchanged                                          |
| `channels`         | int                         | unchanged (frontend sends `1` = Email)             |
| `frequency`        | int                         | `1` Once, `2` Monthly, `3` Yearly                  |
| `onceDate` **NEW** | date `YYYY-MM-DD`, nullable | required when `frequency = 1`, otherwise `null`    |
| `month` **NEW**    | int 1–12, nullable          | required when `frequency = 3`, otherwise `null`    |
| `dayOfMonth`       | int 1–31, nullable          | required when `frequency` is 2 or 3; `null` when 1 |
| `timeOfDay`        | string `HH:mm`              | required for all three                             |
| `targets`          | array                       | see §4                                             |

**Validation (return 400 with `message` + `data[]`):**

- **Once:** `onceDate` + `timeOfDay` must be in the future in the branch's timezone.
- **Yearly:** `dayOfMonth` must exist in `month`. `31` with April is rejected; `29` with February is allowed.
- **Monthly:** `dayOfMonth` 1–31. Days 29–31 run on the last day of shorter months (as today).
- **Yearly 29 February:** in non-leap years it runs on 28 February.
- When `isEnabled = true`, at least one target is required (as today).

**Run behaviour:**

- **Once:** sends a single time. Afterwards set `isEnabled = false` and `nextRunAt = null`, and keep `lastRunAt` and `lastNotificationStatus`.
- **Monthly and Yearly:** recompute `nextRunAt` after each run (as today).
- Recompute `nextRunAt` on every save.

---

## 4. `NotificationScheduleTargetDto`

| Field                 | Type           | Status                             |
| --------------------- | -------------- | ---------------------------------- |
| `targetType`          | int            | changed meaning for `2`, see below |
| `userId`              | uuid, nullable | unchanged                          |
| `notificationGroupId` | uuid, nullable | unchanged                          |
| `roleId`              | uuid, nullable | unchanged                          |
| `branchId` **NEW**    | uuid, nullable | used by types 2 and 4              |

`NotificationTargetType`:

| Value | Name                         | Fields                                                             | Resolves to                                    |
| ----- | ---------------------------- | ------------------------------------------------------------------ | ---------------------------------------------- |
| 1     | User                         | `userId`                                                           | that user                                      |
| 2     | **Branch** (was "All users") | `branchId` (if `null`, use the request's branch)                   | all active users of the branch                 |
| 3     | Group                        | `notificationGroupId`                                              | active members of the group                    |
| 4     | Role                         | `roleId`, `branchId` **NEW** (if `null`, use the request's branch) | active users with that role **in that branch** |

**At send time:**

- De-duplicate users across all targets.
- Skip inactive users.
- Skip users with no e-mail.

---

## 5. Response changes

### `GET AccountingTemplate/GetNotification/{id}` and `GET AccountingTemplate/Get/{id}` → `notification`

The frontend needs these fields to re-open the modal in the same state it was saved in.

```json
{
  "id": "58ae86ee-5089-4702-830a-7fc7dbfb2791",
  "referenceId": "79271978-1ff3-4f76-9c33-7006c791353a",
  "isEnabled": true,
  "channels": 1,
  "frequency": 3,
  "onceDate": null,
  "month": 5,
  "dayOfMonth": 15,
  "timeOfDay": "12:00",
  "nextRunAt": "2027-05-15T12:00:00",
  "lastRunAt": null,
  "lastNotificationStatus": null,
  "notifyTo": [
    {
      "targetType": 4,
      "id": "3fa85f64-5717-4562-b3fc-2c963f66afa7",
      "name": "TN_Dev",
      "roleId": "3fa85f64-5717-4562-b3fc-2c963f66afa7",
      "branchId": "bb67d2f8-bb27-411a-9075-41f1d755ee7d",
      "branchName": "Dhaka",
      "isActive": true
    },
    {
      "targetType": 3,
      "id": "d211bbf7-2102-4d10-ba7e-6ebf0d6d85e5",
      "name": "Template-1 Notification",
      "isActive": true
    }
  ]
}
```

New per-target fields:

- `branchId` and `branchName` on types 2 and 4, and on type 1 (the branch the user was picked from, if stored).
- `roleId` on type 4.
- `isActive` on every type.

### `GET AccountingTemplate/GetAll` rows

Add these fields:

- `notificationFrequency`
- `notificationOnceDate`
- `notificationMonth`

They sit next to the existing `notificationDayOfMonth` and `notificationTimeOfDay`. `notifyTo` follows the same shape as above.

---

## 6. Dropdown changes

| Endpoint                             | Change                                                                                                                | Purpose                                       |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `GET NotificationGroup/RoleDropdown` | add query `branchId` (optional; default the request branch) → roles that have at least one active user in that branch | Role dropdown filtered by the chosen branch   |
| `GET User/DropdownForUsers`          | add query `branchId` (optional). `roleId` already exists; today the branch comes only from the `X-Branch-Id` header   | Users dropdown filtered by branch + role      |
| `GET Branch/DropdownForBranch`       | no change                                                                                                             | Branch dropdown (multi-branch companies only) |

Every item should return `{ id, name, code? }`, as today.

---

## 7. Menu-action ApiRoute (Voucher Template menu, `frontendRoute: voucher-template`)

**Update (`0003`)**, with the new item in bold:

`AccountingTemplate/SaveNotification, AccountingTemplate/ToggleNotification, AccountingTemplate/SendNotificationNow, User/DropdownForUsers, NotificationGroup/Dropdown, NotificationGroup/RoleDropdown,` **`Branch/DropdownForBranch`**

---

## 8. Sample `SaveNotification` requests

**Once, to a whole branch**

```json
{
  "referenceId": "79271978-1ff3-4f76-9c33-7006c791353a",
  "isEnabled": true,
  "channels": 1,
  "frequency": 1,
  "onceDate": "2026-05-15",
  "month": null,
  "dayOfMonth": null,
  "timeOfDay": "12:00",
  "targets": [
    { "targetType": 2, "branchId": "bb67d2f8-bb27-411a-9075-41f1d755ee7d" }
  ]
}
```

**Monthly on the 5th, to a role inside a branch**

```json
{
  "referenceId": "79271978-1ff3-4f76-9c33-7006c791353a",
  "isEnabled": true,
  "channels": 1,
  "frequency": 2,
  "onceDate": null,
  "month": null,
  "dayOfMonth": 5,
  "timeOfDay": "10:00",
  "targets": [
    {
      "targetType": 4,
      "roleId": "3fa85f64-5717-4562-b3fc-2c963f66afa7",
      "branchId": "bb67d2f8-bb27-411a-9075-41f1d755ee7d"
    }
  ]
}
```

**Yearly on 15 May, to specific users plus a group**

```json
{
  "referenceId": "79271978-1ff3-4f76-9c33-7006c791353a",
  "isEnabled": true,
  "channels": 1,
  "frequency": 3,
  "onceDate": null,
  "month": 5,
  "dayOfMonth": 15,
  "timeOfDay": "12:00",
  "targets": [
    { "targetType": 1, "userId": "27c947b5-9819-4d8e-aaaa-2207bb0bab04" },
    { "targetType": 1, "userId": "8bd73cc7-a557-44c6-a66c-0978670e05a2" },
    {
      "targetType": 3,
      "notificationGroupId": "d211bbf7-2102-4d10-ba7e-6ebf0d6d85e5"
    }
  ]
}
```

---

## 9. Open questions for backend

1. **Frequency numbering:** confirm `1 Once / 2 Monthly / 3 Yearly`, and say when the migration of existing `1` rows to `2` runs.
2. **Field names:** confirm `onceDate`, `month` and `branchId` (the frontend is built against these).
3. **Timezone** used for `onceDate` + `timeOfDay` and for `nextRunAt`: the branch's timezone or the server's.
4. **Type 1 (User) targets:** should we also store the `branchId` and `roleId` the user was picked under? They would be accepted on the target and returned in `notifyTo`. This lets the modal re-open with the same branch and role filter. Without them, the frontend falls back to the active branch and no role.
