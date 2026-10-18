# Particular Field Drag-to-Resize (Batch voucher only now)

> **Single voucher dropped this 2026-10-17.** Its header is now a CSS grid
> (`Journals/components/VoucherHeader.module.css`: 4 / 2 / 1 columns at
> >=1200 / >=576 / <576px) with Particular on its own full-width row, so the
> drag handle (and its extra Tab stop) is gone from `VoucherHeaderForm.jsx`.
> Batch (`VoucherAccordionItem.jsx`) still has everything described below.

## Files
- `src/accounting/components/GLmodule/Helpers365/VoucherAccordionItem.jsx` (batch voucher header row)
- `src/accounting/components/GLmodule/Journals/components/VoucherHeaderForm.jsx` (single voucher header row)
- `src/accounting/components/GLmodule/Journals/components/CurrencyRateSection.jsx` (sibling fields in the same row, single voucher only)

## The ask
User wanted the Particular/Narration field to be horizontally resizable, with sibling fields (Voucher Date, Voucher Type, Rate Type, currency fields) shrinking/shifting to make room — not overlapping.

## First attempt (wrong): CSS Grid → Flexbox alone doesn't fix it
The row was originally `display: grid; gridTemplateColumns: repeat(auto-fit, minmax(200px, 1fr))`. Native `<textarea resize>` (the shared `CustomTextarea` in `CommonInputFields.jsx` defaults to `resize: 'both'`) dragged past its grid cell just overlapped neighboring cells, since **Grid track widths don't renegotiate when a child overflows its cell** — this part of the diagnosis was correct.

Converting the container to `display: flex; flex-wrap: wrap` (each field `flex: 1 1 <min>px`) was the natural next step, since Flexbox *does* recompute sibling sizes when one flex item's box grows. **This alone did not fix it** — dragging the native resize handle on a flex item does not reliably trigger the browser's flex-layout algorithm to reflow siblings. This is a real, documented cross-browser inconsistency: native `resize` grows an element's box somewhat independently of the layout engine's live redistribution, in ways that differ from an actual `width`-driven resize.

## Actual fix: stop using native resize, drive it with a custom drag handle
1. Disable native resize on the Particular textarea: `style={{ resize: 'none' }}` (passed through `CommonInputFields`, overrides `CustomTextarea`'s default `resize: 'both'` since `...props?.style` spreads last).
2. Give the Particular field's wrapper a **controlled, explicit flex-basis**: `flex: 0 0 ${particularWidth}px` (React state, not CSS-only).
3. Every sibling field keeps `flex: 1 1 <min>px` (grow/shrink, floor at its min width) — since Particular's basis is now a real state change causing a real re-render, Flexbox correctly redistributes the remaining row width among the `flex: 1` siblings. This is genuine reflow, not the native resize handle.
4. A small custom drag handle (`role="separator"`, `aria-orientation="vertical"`, `aria-valuenow/min/max`, `tabIndex={0}`) sits on the field's right edge: `onMouseDown` starts a `document`-level `mousemove`/`mouseup` drag tracking a `dragState` ref (`startX`, `startWidth`), clamped between `PARTICULAR_MIN_WIDTH` (160/200) and `PARTICULAR_MAX_WIDTH` (640). `onKeyDown` supports ArrowLeft/ArrowRight (±20px) for keyboard users.

This is the WAI-ARIA "window splitter" pattern. The IDE's stricter Sonar linter flags it (`non-interactive-element-with-handlers`, `tabIndex-on-non-interactive`, `use <hr> instead of role="separator"`) — these are known false positives for this exact widget shape; the project's real ESLint config has zero complaints about it. Don't "fix" these by downgrading to a less semantic element.

## Applied independently in two places (not yet extracted to a shared hook)
Both `VoucherAccordionItem.jsx` (batch) and `VoucherHeaderForm.jsx` (single) have their **own copy** of this same state/handlers (`particularWidth`, `startResizingParticular`, `handleParticularResize`, `stopResizingParticular`, `handleParticularResizeKeyDown`) and the same constants. If a third consumer needs this, extract to a shared hook (e.g. `useResizableFlexField`) rather than copying a fourth time.

`CurrencyRateSection.jsx`'s fields also needed `flex: 1 1 200px` wrappers added for consistent sizing, since it renders sibling fields in the *same* flex row as `VoucherHeaderForm.jsx` (both mounted inside one shared container in `Journals/index.jsx`).
