# CSS Layout / Viewport-Height Gotchas (recurring)

Several stray-scrollbar and gap bugs this codebase hit all trace back to the same few CSS mechanics. Check these first when a page shows an unexpected scrollbar or a thin gap.

## 1. Viewport-height clearance math must match at EVERY breakpoint

When content is pushed down by a fixed header (via `top` or `padding-top`) and a sibling/child fills the rest with `height`/`min-height: calc(100vh - X)`, the **offset and the subtraction must be equal, in the same unit, at every breakpoint**. When they drift, you get either a gap (offset > subtraction) or an overflow scrollbar (offset < subtraction).

**This app's header height:** `5rem` everywhere **except `5.5rem` at the laptop breakpoint** (`respond('laptop')`, ≤1400px). So any `100vh - Xrem` layout needs `5.5rem` at laptop, `5rem` elsewhere.

**Root font is 13px on ≤1600px screens** (`_reset.scss`), so `rem ≠ px`: `5rem = 65px`, not 70px. **Never mix units** — don't subtract a hardcoded `px` from a `rem` offset. Bugs fixed this way:
- `.deznav` (`_sidebar-global.scss`): `top: 5rem/5.5rem` vs `height: calc(100% - 70px/78px)` → 5px line/gap at bottom. Fixed to `calc(100% - 5rem/5.5rem)`.
- `.content-body .container-fluid` (`_reset.scss`): `min-height: calc(100vh - 5rem)` fixed while `.content-body` `padding-top` was `5.5rem` at laptop → 0.5rem overflow → stray Y scroll on landing. Fixed by matching `min-height` subtraction to `padding-top` per breakpoint.

## 2. Flex items don't shrink below content — `min-width: 0`

A flex item defaults to `min-width: auto`, so it **won't shrink below its content's intrinsic width**. A fixed-width child (e.g. a `width: 200px` button) then forces the flex item wide → row overflows → **horizontal scroll that `overflow: hidden` can't fix** (the layout width is decided before clipping). Fix: `min-width: 0` on the flex item (and on inner `.form-control`s in flex rows). Applied to `.login-panel` (a Bootstrap col in the flex `.row`).

## 3. `overflow-x: hidden` silently creates a Y scroll container — use `clip`

Per the CSS overflow spec: if one axis is `hidden`/`auto`/`scroll` and the other is `visible`, the `visible` one **computes to `auto`**. So `overflow-x: hidden` on an element with default `overflow-y: visible` turns it into a **vertical scroll container** → phantom Y scrollbar. Use **`overflow-x: clip`** for a horizontal-only guard: `clip` is grouped with `visible`, so it does NOT promote the other axis. (Fixed the login wrapper `.login-style3`.)

## 4. `flex-grow: 1` + a `min-height` floor = overflow on short viewports

`flex-grow: 1` already fills available space, so an additional `min-height: 600px` floor only ever ADDS height beyond the container on short (laptop) viewports → overflows `100vh` → scrollbar. If the child should just fill, use `flex-grow: 1` + `min-height: 0`, not a px floor. (Fixed `.login-form`.)

## 5. `position: fixed` escapes ancestor `overflow: hidden` clipping

A `position: fixed` element is NOT clipped by an ancestor's `overflow: hidden` — **unless** an ancestor has `transform`/`filter`/`perspective`/`will-change` (which makes it the containing block for fixed and re-enables clipping). Used deliberately for the collapsed-sidebar flyout (`[[navigation-responsive-architecture]]`) to escape the PerfectScrollbar clip while staying a DOM child (so scoped styles still apply). Verify no transformed ancestor before relying on it.

## 6. PerfectScrollbar hijacks wheel from nested scrollables

PS attaches a **native** `wheel` listener to its container. A nested `overflow: auto` element inside it won't scroll on wheel — PS scrolls the parent instead. A React `onWheel` can't stop it (PS's native listener fires during native bubbling, before React's root-delegated events). Fix: a **native** `wheel` listener on the nested element (`ref` + `useEffect`, `{ passive: true }`) calling `stopPropagation()`. Also add `overscroll-behavior: contain` to keep scroll from chaining to the page.

## 7. A `::after`/`::before` needs `content` to render at all — and `position` for offsets to do anything

A pseudo-element with no `content` declaration anywhere in its cascade is **never generated** by the browser, no matter how correct its other properties (border, transform, color) are. `_sidebar-global.scss`'s `.has-arrow:after` (the parent-menu expand/collapse chevron, built from colored borders + rotation) had border/transform styling but **no `content: ''` and no `position: absolute`** in any rule targeting it — checked back to the very first commit in this repo's history. Result: the chevron silently never rendered, ever, in any version — reported as "I don't see the arrow anymore" (read as a regression, was actually a day-one bug). Fix: add `content: ''; position: absolute;` to the base rule. Also remember `top`/`right`/`bottom`/`left` do nothing without a `position` other than `static`.

## 8. A popup that must escape a scrolling ancestor needs `position: fixed` + a computed rect, not `position: absolute`

`position: absolute` only escapes normal document *flow* — it's still clipped by an ancestor's `overflow: auto`/`hidden` (unlike `position: fixed`, see #5). `CommonInputFields.jsx`'s shared `AutoComplete` component (backs every `type: 'autocomplete'` field, 21 consumers app-wide) rendered its options dropdown `position: absolute`, which got clipped by `EntryTable.jsx`'s horizontally-scrolling `.table-responsive` wrapper.

Fix recipe (reusable): compute the input's on-screen box via `inputRef.current.getBoundingClientRect()`, render the dropdown `position: fixed` with `top`/`left`/`width` from that rect, and keep it in sync with a `scroll` listener registered `{ capture: true }` (so it also fires for scroll events from nested scrollable ancestors, not just the window) plus a `resize` listener, both added only while the dropdown is open. Since the computed position matches wherever `absolute` positioning already placed it (right below the input, same width), this is visually identical everywhere else while now also working inside scroll containers.
