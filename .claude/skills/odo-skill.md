---
name: backoffice-ui-design
description: Creates and reviews internal back-office web pages using the design patterns extracted from the reference application.
---

# Backoffice UI Design Skill

## Purpose

Guide the implementation and review of new back-office pages and modules so they match the reference application: an **Odoo 19 Enterprise web client** (runbot "design-theme" build, inspected 2026-07-15). Every rule below was extracted from live inspection of that application; verified computed values are given exactly, and anything not verified is flagged in "Unverified or Inferred Findings".

## When to Use This Skill

- Building a new Odoo module's views (list, form, kanban, settings) or a custom page that must blend into the Odoo back office.
- Building OWL components, widgets, or dialogs inside the Odoo web client.
- Reviewing existing pages for consistency with the reference design.

## Reference Application Context

- Odoo 19 web client (`/odoo/...` URLs), Enterprise edition with ~64 apps installed (Contacts, CRM, Sales, Accounting, Inventory, Settings, etc.).
- Locale observed: en_US, currency USD.
- Modules inspected in depth: **Contacts** (list + form + create/delete flows), **CRM** (kanban pipeline), **Sales** (quotation list + order form with statusbar and order lines), **Settings**, plus the app shell, dialogs, notifications, search, empty states, and responsive behavior at 1440/1024/768/390 px.

## Confirmed Technology and UI Library

**Confirmed:** Odoo 19 web client — OWL framework with Bootstrap 5-based styling (`btn-primary`, `modal`, `badge text-bg-*`, `form-check-input`, `nav-tabs` classes all present). Views are defined as Odoo view XML (list/form/kanban), not hand-written HTML.

**Implication:** new pages should be Odoo views or OWL components reusing Odoo's standard CSS classes and widgets — never a parallel CSS framework.

## Core Design Principles

1. Reuse existing Odoo view types and widgets before creating a custom component.
2. Use Odoo/Bootstrap utility classes and standard component classes instead of hardcoded style values.
3. Keep action placement identical across pages (New top-left, Actions cog next to breadcrumb, view switcher top-right).
4. Preserve the button hierarchy: exactly one `btn-primary` per context; everything else secondary.
5. Always ship list + form (and kanban where card scanning helps) with loading, empty, and error behavior inherited from the framework.

## Application Shell

Confirmed structure (top to bottom):

- **Top navbar**, height **46px**, white (`#FFFFFF`) on light body (`#F9FAFB`). Left: app icon + app name (click = home menu, shortcut Alt+H), then the app's top-level menus and submenus (e.g. "Contacts | Configuration"). Right: systray (softphone, AI, Messages with unread badge, Activities with badge, Studio, company switcher, user avatar menu).
- **Control panel** below the navbar, white, `padding: 8px 16px 16px`, bottom border `1px solid #D8DADD`. Row layout: **New button (primary) far left → breadcrumb → Actions cog → centered search box → pager ("1-80 / 177" with ‹ › buttons) → view switcher icons (List/Kanban/Map/Activity) far right**.
- **Content area** fills the rest; the view scrolls, the navbar and control panel stay put.
- There is **no left sidebar**. Navigation is entirely in the top navbar; the full-screen **home menu** (apps grid over a dark backdrop) is the app switcher.

## Sidebar and Navigation Rules

- Do not add a left sidebar. Put module navigation in the top navbar as menus/submenus (dropdowns).
- Breadcrumb lives in the control panel: `List name / Record name` (e.g. "Quotations / S00091"). Clicking a crumb navigates back; browser Back also works (URLs are routable: `/odoo/<app>`, `/odoo/<app>/<id>`, `/odoo/<app>/new`).
- The user menu (avatar, far right) contains: Help, Shortcuts (Ctrl+K), status, My Preferences, My Odoo.com Account, Install App, Log out.
- Role-based visibility: menus, apps, and Actions-menu entries appear only when the user's groups allow them (e.g. Studio/technical items for admin). Never rely on hiding alone — the server must also enforce access rights.

## Page Layout Rules

- List/kanban views are **full-width** (table stretched to viewport, no max-width card).
- Form views render as a centered **sheet card**: white background, `padding: 16px`, `border: 1px solid #D8DADD`, `border-radius: 4px`, observed width ≈ 886px at 1440px viewport, with the **chatter (message log) as a right-hand pane ≈ 530px wide**. Below ~mobile width the chatter moves under the sheet.
- The page background behind cards is `#F9FAFB`.

## Page Header and Breadcrumb Rules

- Page title = breadcrumb text, 14px regular, in the control panel — there is no big page `<h1>` outside forms.
- In a form, the record name is the `<h1>` inside the sheet: **33.6px (2.4× the 14px base), weight 500**, rendered as an editable input.
- Primary page action ("New") is a labeled `btn-primary` at the far left of the control panel; contextual record actions live in the **Actions cog dropdown** beside the breadcrumb.

## Typography Rules

Confirmed computed values (light theme):

- Font family: system stack — `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Ubuntu, "Noto Sans", Arial, ...`. Do not load a custom webfont.
- Base body: **14px / 21px line-height**, color `#111827`.
- Record title (form h1): 33.6px, weight 500.
- Form labels: 14px, **weight 500**, `#111827`.
- Table header cells: 14px, weight 500, no text-transform.
- Table body cells: 14px regular.
- Buttons: 14px, weight 500.
- Badges: 11.9px (0.85em), weight 500.
- Muted/helper text: 14px, `rgba(55, 65, 81, 0.76)`.

## Colour and Design Token Rules

Confirmed light-theme values:

| Token | Value |
|---|---|
| Primary (buttons, active tab) | `#714B67` (rgb 113,75,103) |
| Primary pressed/active | `#52374B` |
| Accent / links / checked controls | `#017E84` (teal) |
| Body background | `#F9FAFB` |
| Surface (navbar, cards, modals, dropdowns) | `#FFFFFF` |
| Border | `#D8DADD` |
| Main text | `#111827` |
| Muted text | `rgba(55, 65, 81, 0.76)` |
| Danger text `#D23F3A` / invalid-field border `#D44C59` | error |
| Success text `#008818` / badge bg `#28A745` | success |
| Warning text `#9A6B01` / badge bg `#E99D00` | warning |
| Info text `#0180A5` / badge bg `#17A2B8` | info |
| Selected row background | `#D1ECF1` |
| Secondary button bg | `#E7E9ED`, text `#111827` |
| Focus ring | `box-shadow: 0 0 0 4px rgba(134,102,126,0.5)` |

**Dark theme is supported** and follows `prefers-color-scheme` (cookie `color_scheme`). Confirmed dark values: body `#1B1D26`, surface `#262A36`, border `#3C3E4B`, text `#E4E4E4`, primary `#6B3E66`. Never hardcode light-theme colors in custom components — use Odoo variables/classes so dark mode keeps working.

## Spacing and Sizing Rules

Confirmed:

- Navbar height 46px; control panel padding `8px 16px 16px`.
- Buttons: height **33px** (`padding: 5px 10px`), radius **4px**.
- List rows: **41px** tall; header row 40px; cell padding `8px ≈5px`.
- Form sheet padding 16px; form inner groups are 2-column label/field grids (label column ≈130px observed on Sales).
- Kanban cards: ≈316px wide in 348px columns, padding 8px, `border: 1px solid #D8DADD`; cards in a column are flush (−1px bottom margin collapses borders). Radius 0 on kanban cards in this build.
- Avatars in kanban/m2o: 24px, radius 4px. Tag chips: fully rounded pills (`border-radius: 800px`).
- Confirmation modal width 650px, radius 4px.
- Dropdown menus: white, radius 4px, `border: 1px solid #D8DADD`, shadow `0 8px 16px rgba(0,0,0,0.15)`, `padding: 8px 0`, 14px items.
- Base spacing follows the Bootstrap scale (4/8/16px steps observed throughout). Prefer utility classes (`mb-2`, `p-3`, …) over custom margins.

## Card and Section Rules

- Forms: one sheet card per record; group related fields with `<group>` (2-column label/field grid); long content goes into notebook tabs, not extra cards.
- Kanban: one card per record, title first line, key figure second, tags/avatars at the bottom.
- Settings pages: two-pane blocks (`o_setting_box`) — checkbox/toggle left, title + muted helper text right.

## Button Rules

- **Primary** (`btn-primary`, solid `#714B67`, white text): exactly one per context — "New" in lists, the next workflow step in a form statusbar (e.g. "Create Invoice"), the confirming action in dialogs.
- **Secondary** (`btn-secondary`, `#E7E9ED` bg): all other labeled actions (Send, Preview, Cancel).
- **Icon buttons**: borderless systray/pager/view-switcher buttons; must keep an accessible name (`aria-label`/tooltip).
- **Link buttons**: teal `#017E84` text (e.g. "Add a product", "Custom Filter...").
- Destructive actions (Delete, Archive) are **never toolbar buttons**: they live inside the Actions cog dropdown and always go through a confirmation dialog.
- Overflow: rarely-used workflow buttons collapse behind a "..." button in the statusbar.
- In dialogs the ordering is **affirmative first, dismiss second** (e.g. `[Delete] [No, keep it]`, `[Save] [Discard]` in Settings).
- Focus state: 4px primary-tinted ring (see tokens); never remove it.

## Form Rules

- Labels sit **left of the field** in 2-column groups (label col ≈130px); the record name is a large editable `<h1>` at the top of the sheet.
- Inputs are **underline-style**: transparent background, no box border; a 1px bottom border appears on hover/focus/invalid. Input height ≈ row height (labels and values align on a 14px baseline).
- Required fields: no asterisk convention observed; an empty required field is flagged only on save (red bottom border `#D44C59` + `o_field_invalid`). Keep that behavior.
- Many2one fields are autocomplete comboboxes with record avatars; dates render localized ("Jul 15, 4:49 PM"); tags are removable pills; checkboxes/radios use teal accent when checked.
- One2many lines (e.g. order lines) are inline-editable tables inside the form with footer add-links: "Add a product", "Add a section", "Add a note".
- Monetary totals go in a right-aligned subtotal footer block (Untaxed → Taxes → **Total** bold).
- Form workflow header (`o_form_statusbar`): action buttons on the left (primary first), **status pipeline on the right** showing stages (e.g. Quotation → Quotation Sent → Sales Order) with the current stage highlighted.
- Smart buttons (button box, top-right of sheet): stat shortcuts to related records ("5 Opportunities", "$ 41,950.00 Invoiced"), overflowing into "More".
- Save model: edits mark the record dirty and show a **save/discard indicator in the breadcrumb area** (cloud/check icons); Save keeps you on the record and updates URL + breadcrumb (create: `/new` → `/odoo/app/224`). **No success toast on save** — don't add one.
- Cancel/Discard reverts in place; no navigation away.

## Validation Rules

- Validation runs **on save**, not per keystroke.
- Invalid fields get a red bottom border (`#D44C59`) via `o_field_invalid`; a **danger toast top-right** reads "Missing required fields".
- Keep messages short and named after the problem ("Missing required fields"); highlight every offending field, don't just toast.
- Server errors surface in a modal dialog (framework default) — let them; never swallow them.

## Data Table Rules

- Structure: selection-checkbox column → avatar/icon column → data columns → optional-columns toggle (⚙ at the far right of the header row).
- Header: 14px/500, background = page bg `#F9FAFB`, `border-bottom: 1px solid #D8DADD`; click to sort (arrow indicator); rows 41px, zebra-free, hover highlight.
- Text left-aligned; **monetary/numeric columns right-aligned** ("$ 5.75", "$ 41,950.00" — symbol + thousands separators, 2 decimals). Dates localized ("Jul 15, 4:49 PM").
- Status columns use pill badges (see Status Badge Rules).
- Selecting rows swaps the breadcrumb area for a live-region **"N selected"** banner (with Unselect All ✕) and the **Actions menu** (Export, Duplicate, Archive, Delete, …). Selected rows get `#D1ECF1` background.
- Pagination: control-panel pager "1-80 / 177" with prev/next; 80 records per page default; disabled arrows when at bounds.
- Long text truncates with ellipsis; the table scrolls horizontally (`overflow-x: auto`) when columns don't fit.
- Export and "Insert in spreadsheet" belong in the Actions menu, not as toolbar buttons.

## Search and Filter Rules

- One search box, centered in the control panel, placeholder "Search...", shortcut Alt+Q.
- Typing opens a suggestion dropdown "Search *Field* for: *term*" letting the user pick which field to match.
- Applied criteria become **facet chips** in the box (`Name zzzz` on `#E7E9ED`, radius 4px, each with a remove ✕).
- The dropdown toggle at the right of the box opens a three-section panel: **Filters | Group By | Favorites** (favorites = "Save current search").
- New list pages must define sensible default filters, group-bys, and searchable fields rather than custom filter UIs.

## Modal and Confirmation Rules

- Modals: centered, white, radius 4px, 650px wide for confirmations; header with title + close ✕, body text, footer with affirmative-first buttons.
- Destructive confirms use plain-language title/body (e.g. "Bye-bye, record!" … "It will be gone forever!") with `[Delete]`(primary) `[No, keep it]`(secondary). Always confirm before delete/archive of saved records.
- **Escape closes** the dialog; initial focus lands on the primary footer button; `role="dialog"` is set.
- No drawers/slide-over panels were observed — use modals or inline editing instead of introducing a drawer pattern.

## Tabs Rules

- Notebook tabs (`nav-tabs`) sit inside the form sheet below the main field groups (e.g. "Order Lines | Other Info | Notes").
- Active tab text = primary `#714B67`; inactive = body text. Keep tab labels to 1–3 words; tabs never navigate away from the record.

## Status Badge Rules

- Pill badges (`border-radius: 800px`), 11.9px, weight 500, white text on semantic background: success `#28A745`, warning `#E99D00`, danger `#D44C59`, info `#17A2B8` (e.g. "Sales Order" in green on the quotations list).
- Colored tags (categories) are the same pill shape with per-tag pastel backgrounds and dark text.
- Use a badge for lifecycle state in lists; use the statusbar pipeline for the same state inside the form.

## Toast and Notification Rules

- Toasts (`o_notification`) are **fixed top-right** (≈53px from top, 16px from right), white, rounded, `shadow-lg`, with a colored severity bar/icon; they auto-dismiss.
- Use toasts for transient errors/warnings ("Missing required fields"); do **not** toast successful saves.

## Loading State Rules

- Views render skeleton/blank content briefly with a top loading indicator managed by the framework; lazy counts (smart buttons, kanban column totals) fill in after load. Rely on framework loading; don't add custom spinners to standard views.

## Empty State Rules

- Empty lists/filters show the `o_view_nocontent` helper: a bold CTA line ("Create a Contact in your address book") plus one muted explanatory sentence. Every new list view must define this helper text; phrase it as the action the New button performs.

## Error State Rules

- Field-level: red underline + toast (see Validation).
- Record-level/server: modal error dialog from the framework.
- Access errors surface as framework dialogs/redirects — pages must still hide actions the user can't perform (see Role rules).

## Responsive Design Rules

Observed behavior — the app is responsive and mobile is supported:

- **1440px / 1024px:** identical layout; tables use `overflow-x: auto` when needed.
- **≤768px:** top navbar collapses app/menu items behind a burger; search still visible at 768.
- **≤390px (phone):** **list views automatically fall back to kanban cards**; search collapses to an icon; "New" stays visible; form sheets go full-width and borderless, field groups stack to **one column**, the chatter moves **below** the sheet, the statusbar hides, and the button box collapses.
- Follow the same rules for custom pages: single-column stacking, kanban fallback for tables, keep the primary action visible.

## Accessibility Rules

Confirmed in the app — preserve all of these in new work:

- Dialogs: `role="dialog"`, Escape closes, initial focus on the primary action, close ✕ in the header.
- The selection banner is an `aria-live="assertive"` alert region.
- Form labels use `label[for]` associated to input ids; keep the association for custom widgets.
- Icon-only buttons carry accessible names/descriptions ("Unselect All", "Show activities", "Home menu").
- Keyboard: global shortcuts (Alt+H home, Alt+Q search, Ctrl+K command palette); focus ring is a visible 4px tinted shadow — never suppress it.
- Tables use real `<table>` semantics (columnheader/cell roles exposed).
- Known gap (do **not** copy): one observed `label[for]` pointed at a missing id on the Sales form; always verify associations resolve.

## Role and Permission UI Rules

- Hide menus, buttons, and Actions-menu entries the current user cannot use (group-based visibility), but treat that purely as UX — the backend must independently enforce access rights on every RPC.
- Never show a disabled button as a substitute for a permission check.

## CRUD Workflow Rules

1. **Create:** "New" (or kanban quick-create) → editable form at `/odoo/<app>/new` → Save → URL/breadcrumb switch to the record. No success toast.
2. **Read:** click a row/card to open the form; breadcrumb returns to the list.
3. **Update:** edit in place → dirty indicator appears → Save or Discard.
4. **Delete/Archive:** Actions cog (form) or select-rows + Actions (list) → confirmation dialog → list refreshes; archives are recoverable via Unarchive, so prefer Archive over Delete for business records.

## Reusable Component Patterns

Reach for these, in order, before writing anything custom: standard list/kanban/form views, field widgets (many2one, tags, date, monetary, badge, statusbar), smart buttons, notebook tabs, `o_setting_box` settings blocks, ConfirmationDialog, notification service (toast), search view with filters/group-by/favorites, chatter.

## Page-Type Templates

### List Page

Control panel (New + breadcrumb + Actions + search + pager + view switcher) → full-width table with selector checkboxes, avatar column, sortable headers, right-aligned numbers, pill status badges, optional-column ⚙, nocontent helper. Provide kanban as alternate view.

### Create Page / Edit Page

Same form view (`/new` vs `/<id>`). Sheet card + optional statusbar (workflow actions left, stage pipeline right) + smart-button box + h1 record name + 2-column groups + notebook tabs + subtotal footer for monetary docs + chatter aside.

### Detail Page

Odoo has no separate read-only detail page — the form *is* the detail page with inline editing. Don't build a separate viewer.

### Kanban / Pipeline Page

Columns per stage with header (name + aggregate, e.g. "New | $ 80,000") and progress bar, quick-create in column, flush white cards (title, amount, partner, tags, avatar), "add column" affordance at the end.

### Configuration Page

Settings pattern: control panel with **Save/Discard**, left nav of app sections, searchable two-pane setting blocks (toggle left, title + muted helper right).

## New Page Implementation Workflow

1. Pick the closest existing page in the app and mirror its view type and control-panel setup.
2. Define list view (columns, badges, default filters/group-bys, nocontent helper) and form view (groups, statusbar if there is a workflow, tabs, chatter).
3. Use standard widgets and semantic classes only; no hardcoded colors/sizes.
4. Add Actions-menu entries for destructive/bulk operations with confirmations.
5. Check both color schemes and the 390px width behavior.
6. Document any intentional deviation from these rules in the module's README/commit message.

## Existing Page Review Workflow

Check, in order: control-panel layout matches the standard; exactly one primary button; destructive actions confirmed and tucked in Actions menu; labels associated and icon buttons named; validation on save with red underline + toast; numbers right-aligned and localized; badges are pills with semantic colors; empty-state helper present; dark mode not broken by hardcoded colors; mobile fallback works.

## Do

- Use `btn-primary` once per context; secondary for the rest; affirmative before dismissive in dialogs.
- Put Delete/Archive behind the Actions cog + confirmation dialog.
- Right-align monetary columns and use "$ 1,234.56" formatting; localized dates ("Jul 15, 4:49 PM").
- Use pill badges for status, chips for tags, smart buttons for related-record counts.
- Keep the 46px navbar / control-panel shell untouched; navigate via breadcrumbs and routable URLs.
- Provide `o_view_nocontent` helper text on every new list/kanban.

## Do Not

- Do not add a left sidebar, custom fonts, boxed inputs, success-toast-on-save, or drawer panels — none exist in the reference app.
- Do not hardcode hex colors in components (breaks dark mode); don't invent new status colors.
- Do not place destructive buttons in the toolbar or skip confirmation.
- Do not build a read-only detail page separate from the form.
- Do not disable or hide the focus ring, or leave icon buttons unnamed.

## Known Inconsistencies

- One `label[for]` on the Sales order form referenced a non-existent input id; treat as a defect, not a pattern.
- Kanban cards have 0 border-radius while buttons/cards/modals use 4px — likely specific to this design-theme build; follow whatever the runtime theme gives, don't override.
- The playful delete-dialog copy ("Bye-bye, record!") is Odoo default; custom modules may use a plain "Are you sure?" tone but must keep the same dialog structure.

## Unverified or Inferred Findings

- Exact hover-state colors for rows/buttons were not sampled; assume the framework defaults (inferred).
- Focus trapping inside dialogs was not explicitly tab-cycled (initial focus and Escape were verified; full trap is inferred from Bootstrap modal behavior).
- Colour contrast ratios were not measured; the muted-text alpha and teal links should be contrast-checked before reuse on custom backgrounds.
- Loading skeleton details and the 768–1024px exact breakpoint for the list→kanban fallback were not pinpointed (fallback confirmed at 390px, absent at 768px).
- The 80-rows-per-page default was observed on Contacts only.
