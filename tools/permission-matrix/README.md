# Permission matrix check

Checks the permission matrix (`USB_Matrix_Config`, a Google Sheet) against the code of the **whole app**: every route, the APIs each page calls and the permission codes it checks. It downloads the latest sheet and saves it as an `.xlsx` with every fix already made and highlighted, so you can see exactly what to copy back to the Google Sheet.

The tool only reads the sheet; it never changes it.

## Run it

From anywhere inside the repo:

```bash
npm run permissions
npm run permissions -- --offline      # options go after --
```

From any folder in WSL:

```bash
node /home/tn-99341/work/usb-accounting-frontend/tools/permission-matrix/matrix.mjs
```

It needs the repo's `node_modules` (it reads the code with esbuild, which comes with Vite): run `npm install` once if you have not.

## The link

The sheet's link is the `PERMISSION_SHEET_LINK` key in the repo's `.env` (git-ignored):

```
PERMISSION_SHEET_LINK=<the sheet's link>
```

To change it, edit that line. A key set in the shell wins over `.env`. It is deliberately not a `VITE_` key: Vite only exposes `VITE_` keys to the app, so this one never ends up in the build.

## What a run does

1. **Reads the code**: every route the app mounts and what its pages do (a few seconds; see [How the code is read](#how-the-code-is-read)).
2. **Downloads the latest sheet**, every time.
3. **Keeps your previous download**: `workspace.local/downloads/USB_Matrix_Config.xlsx` is renamed `USB_Matrix_Config (<its date>).xlsx` first. Nothing is ever deleted; remove old files yourself.
4. **Saves the new download** as `workspace.local/downloads/USB_Matrix_Config.xlsx`, with the fixes made in the **Modules**, **Submodules**, **Menu** and **Menu Actions** tabs:

   | Color | Meaning | What you do in the Google Sheet |
   |---|---|---|
   | Yellow row | Changed here. The cells that changed are **bold on bright yellow**. | Copy the changed cells into the same row. |
   | Green row | A new row, placed next to the rows it belongs with. | Add the row. |
   | Red row | The menu's route has no page in the app (or the row is a duplicate). Left as it was. | Delete the row. |
   | Blue (To do list only) | Worth a look, but the code alone cannot prove it is wrong. Nothing is changed. | Decide. |

   A **To do** tab opens first: the color legend, then one line per item with its row number in this file and in the Google Sheet, and the reason (which page, which file, why that action). It also lists what other people edited since your previous download.
5. **Prints a summary** (the first 25 items per tab; `--verbose` for all) with the full path of the saved file and, on WSL, the Windows path to open it in Excel. The full list is also saved as `workspace.local/reports/<date>.md`.

The `.xlsx` is rebuilt from the sheet's cell values: every tab is there (hidden ones stay hidden), but the Google Sheet's own colors, fonts and column widths are not.

Set the Google Sheet's **Component Code** column to *Format › Number › Plain text*, or a pasted `0001` turns into `1`.

## What is checked

Every module the same way: the code says which menus, actions, APIs and codes must exist, and structure rules say how the menu tree must hang together. There is no hand-written list to keep up to date.

### Against the code

| Found in the code | In the sheet | Result |
|---|---|---|
| a route (first part of the path) | no Menu row with that Frontend Route, but a menu named after it (`notification-group` → "Notification Group") | **yellow**: that menu gets the route. Routes that slipped a row are swapped back this way, as long as the route a menu gives up still has a menu named after it |
| a route | no Menu row for it at all | **green** menu row, top level of the module/submodule its route file's other menus use, named after the route; rename and move it as you like |
| a route | Frontend Route differs only in case | **yellow**: the app compares routes exactly |
| a permission code the page checks (`hasAddPermission`, `AccountingComponentCode.TaxPermission`, ...) | no action row with that code | **green** action row |
| an API the page calls | not listed under any action of that menu | added to the action it most likely belongs to (**yellow**, or a **green** row if that action is missing). The To do line says why: a custom action of the menu with a matching word ("Posting" → "Bulk Posting & Reverse Entry"), else the HTTP method and name (DELETE / Delete… → Delete, Add/Create/Save… → Add, PUT / Update/Approve/Post… → Update, Export/Excel → Download, else View) |
| no page has the route | a leaf Menu row with no menus under it (and its actions) | **red** |
| — | an API listed under a menu that its page does not call (with "looks like a typo of …" when it is one or two letters off an API the app calls) | **blue** |
| — | an action code the page does not check | **blue** |
| — | a module/submodule the menus use is missing from Modules/Submodules | **green** |
| — | a module/submodule no menu uses | **blue** |

Never checked: APIs whose name contains "Dropdown" or "Download" (allowed for everyone), routes that need no menu (`user-profile`, `system-health`, `released-versions`), and APIs called from shared code on a large share of all pages (the token refresh, the GL search in the shared filters): those are listed once under Notes in the To do tab.

### The menu tree (structure rules)

Every Menu row, every module:

| Rule | If not | Result |
|---|---|---|
| Menu Name is filled in | blank | **yellow**: taken from the row's own Level column |
| Parent Menu is "Root" or another menu in the same module and submodule | blank | **yellow** → Root |
| | names a menu that is not there (or is in another submodule), or a name used twice | **blue**: the right parent is your call |
| Depth is 1 for a Root row, else the parent's depth + 1 | wrong | **yellow** |
| Level 1-4 are the names from the top of the tree down to the row (a folder: Level 1 = its name; a page in it: Level 1 = folder, Level 2 = page) | wrong | **yellow** |
| Is Leaf is "No" on a menu with menus under it | "Yes" | **yellow** |
| at most 4 levels; no loop of parents | | **blue** |
| every Menu Actions row names a menu of its module | not found | **blue**, saying which module has a menu by that name |

## How the code is read

- **Routes**: the route files `src/App.jsx` mounts (`AccountingRoutes`, `AdminRoutes`, ...) are run in a sandbox, so paths written as constants, nested `children` and lazy pages come out exactly as React Router sees them. Layout routes without a path are skipped.
- **Pages**: each route's page is built with esbuild like the app build, one page at a time, with tree shaking. Code that is commented out or never used does not count; a lazily loaded modal does.
- **APIs**: endpoint constants (`API.X`, and `const { X } = API`) with their real values from the endpoints files, and inline `/api/Controller/Action` strings. The HTTP method comes from the call around it (`useGET`, `usePost`, `useDelete`, `axios.put`, ...). Comparison ignores case and `{id}` parts.
- **Codes**: `XComponentCode.Name` constants (values from `src/constants/PermissionComponentCode.js`) and the `hasViewPermission` / `hasAddPermission` / ... flags a page actually uses.

It is a static read: a URL built at run time from pieces, or a component that only some pages render in some mode, can be missed or over-counted. That is why removals of APIs and codes are only reported (blue), never made.

## Commands and options

| | |
|---|---|
| *(none)* | the usual run, described above |
| `--offline` | rebuild the `.xlsx` from the last download, without downloading |
| `--verbose` | print every item, not the first 25 per tab |
| `--is-new No` | value for the "is New" column of added rows (default `Yes`) |
| `changes` | what other people changed between the last two downloads (or `--from <file> --snapshot <file>`) |
| `help` | the commands, and where the link and downloads are |

## Files in `workspace.local/`

Ignored by git and left out of the Docker build: everything here stays on your machine.

| Path | What |
|---|---|
| `downloads/USB_Matrix_Config.xlsx` | the newest highlighted download; older ones are kept beside it with their date in the name |
| `snapshots/<date>.json` | the raw cell values of each download that differed from the one before (what `changes` compares) |
| `reports/<date>.md` | the full list, one per run |
| `config.json` | optional, only if a tab is renamed: `{ "sheets": { "modules": "Modules", "submodules": "Submodules", "menu": "Menu", "actions": "Menu Actions" } }` |
