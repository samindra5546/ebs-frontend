# User profile picture + cover photo - built 2026-11-03

Admin sets them on `/users` (create + update). Shown on `/user-profile`
(header above the tabs) and the landing page welcome (`/`). Since the same
day the user can also change / remove their OWN pictures on `/user-profile`
(nothing else), saved straight away - see "Self-service" below.

`/user-profile` tabs (2026-11-03, user decision): User Info commented out (the
header shows name/role/email), Change Password first and the default
(`DEFAULT_TAB = 'password'`; keys `password` / `2fa` unchanged, no `?t` for the
default, an unknown `?t` falls back to it). Nothing deep-links to `?t=`; the
forced password / authenticator flows are separate pages.

## Self-service (user chose: reuse admin User/Update, 2026-11-03)
No self-update endpoint exists (swagger re-checked). `useOwnPicturesUpdate`
re-reads `GET /api/User/Get/{ownId}` before EVERY save and sends UserName /
Email / RoleId / IsActive back exactly as stored, plus the one picture change.
Refuses to send if the read fails, the record is another id, or a field is
missing (a guessed IsActive could deactivate, a guessed RoleId could change
the role; the token copy is a fallback for name / email / isActive only,
never the role). Then refetches GetUserInfobyToken. **Will 403 for users
without permission on User/Get or User/Update** - requests carry
`X-Active-Route: user-profile`; the backend must allow both there for every
role, or add a real self-service endpoint (then swap the hook body only).
Preview shows at once, controls lock while saving, rolls back on failure.
`usePicturePicker` (pick -> validate -> crop) and `toUserFormData`
(`src/security/helpers/userFormData.js`) are shared with the admin form.

## Files
| File | Role |
|---|---|
| `src/common/components/UserPictures/userPictureConfig.js` | `USER_PICTURE` (aspect, output size, file name per kind), accepted types, 10 MB source limit, `userImageKey` (record -> filePath) |
| `.../UserPictures/useUserImageSrc.js` | authenticated blob download of a picture record (same route as the company logo) |
| `.../UserPictures/ImageCropModal.jsx` | in-house crop dialog (drag, wheel / slider / +- zoom, arrow keys, round mask) -> JPEG `File` |
| `.../UserPictures/UserAvatar.jsx`, `UserCover.jsx` | display pieces with `onError` fallback; sized by the caller via `--avatar-size` / `--avatar-ring` |
| `.../UserPictures/useObjectUrl.js` | blob URL in a layout effect (StrictMode-safe, no stale frame) |
| `src/security/pages/Users/UserPictureFields.jsx` | form editor: 4 RHF fields `profilePicture`/`coverPicture` (File) + `removeProfilePicture`/`removeCoverPicture` |
| `src/security/pages/UserProfile/ProfileHeader.jsx` | profile header |

## Backend contract (auth swagger, :2002, checked 2026-11-03)
`POST /api/User/Add` and `PUT /api/User/Update` are **multipart/form-data**,
PascalCase keys: `UserName, Email, RoleId, IsActive, ProfilePicture,
CoverPicture` (+ `Id, RemoveProfilePicture, RemoveCoverPicture` on Update).
No file and Remove=false keeps the saved picture. `RoleId` is omitted when
empty (binds null on a multi-branch company). `toUserFormData` in Users.jsx.
The JSON body the page used to send no longer matches the backend.

Read side (confirmed by the user 2026-11-03): `profileImage` / `coverImage` on
GetUserInfobyToken (and assumed the same on User/Get/{id}) are FILE RECORDS in
the private bucket, null when unset:
`{ id, filePath: "Accounting/03-Nov-2026/UserProfile/<guid>.jpg", fileName, size }`
(cover: `.../UserCover/...`). Loaded exactly like the company logo:
`useUserImageSrc(record)` GETs
`getFileUrl(ACCOUNTING_BASE_URL, filePath, false)` (= accounting
`/api/File/Download?key=`) through `accountingAxiosInstance` with
`responseType: 'blob'` and shows a blob: URL - a bare `<img src>` cannot send
the token. React Query key `['user-picture', filePath]`, `staleTime: Infinity`:
each upload gets a new GUID path, so a changed picture is a new key (verified:
after a save the new file downloads once and shows on profile + landing).
"Has a picture" (labels, Remove buttons, the landing cover band) is decided from
the record (`userImageKey`), never from the download, so nothing jumps while it
loads. A failed download shows the placeholder. The auth service has no file
route of its own; the accounting one serves these paths.

## Decisions
- Crop output: profile 400x400, cover 1600x400 (4:1), JPEG 0.9 on a white
  backing (transparent PNGs). Change shapes in `USER_PICTURE` only.
- No crop library: in-repo `npm install` hits the jodit peer-dep ERESOLVE and
  Docker uses `--frozen-lockfile` on two lockfiles. Pinch-zoom not built (slider
  works on touch).
- Profile cover = full 4:1 up to `max-height: 20rem`, then trimmed evenly.
  Landing band is shorter (`clamp(6rem, 12vw, 10rem)`) and only shown when a
  cover exists; without one the welcome is the old compact row.

## Traps hit
- **The avatar row overlapping the cover ate the cover's button clicks** (the
  row is full width; negative margin pulls it over the band). Fixed with
  `pointer-events: none` on the row, `auto` on its children - in BOTH the
  Users form and ProfileHeader. Found only by a real click in the browser
  probe - `setInputFiles` had bypassed it.
- `.btn-link` sets `color: var(--accent)` at one-class specificity (and on
  `:hover`); a module colour class ties with it - use two classes + states.
- `outline-secondary` is near-invisible on the dark modal; use `secondary`.

## Verified (2026-11-03)
Real app on :3000, backend fully mocked: crop geometry by pixel colour (zoom +
drag clamps, keyboard pan), output sizes, exact Add/Update multipart bodies
(remove / undo / untouched / reset / cancel), bad file type, landing + profile
at 1440 and 390 (no x-scroll), broken image URL fallback, light + dark.
`npm run build` green. **Not verified:** the real backend (no login in the
sandbox), the real `profileImage` URL format, `npm run e2e`.
