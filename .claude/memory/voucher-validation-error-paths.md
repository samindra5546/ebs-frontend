# Voucher Validation — where a yup error is PATHED decides whether it can clear

Fixed 2026-09-13. Supersedes the `trigger(rowPath)` workaround in
[[batch-voucher-drcr-redesign]]. Read this before touching
`multiVoucherValidation.js` or any `.test()` in the GL module.

## The rule

**An object- or array-level `.test()` with no `path` raises its error on the
PARENT node, and RHF can never clear it.**

`executeSchemaAndUpdateState` / `onChange` set and unset errors at the exact
name they revalidated. `schemaErrorLookup`'s walk-up stops at the **first
non-array ancestor present in `_fields`** — which is the row object — so a
field change can never reach an error sitting on the row, and an array-node
error is even further out of reach. The message survived every edit until the
next submit.

Verified against the installed libs, not reasoned: **react-hook-form 7.80.0**
(package.json says `^7.43.9`; the "7.81" in older notes is wrong),
yup 1.7.1, @hookform/resolvers 3.10.0.

## What changed in `multiVoucherValidation.js`

| Rule | was | now |
|---|---|---|
| `dr-or-cr` | row object | `drAmount` |
| `chart-dr-link` | row object | `drAmount` |
| `offset-cr-link` | row object | `crAmount` |
| `recon-field` | row object | `scbId` |
| `offset-recon-field` | row object | `offset_scbId` |
| `balanced-entry` | rows ARRAY | `<voucher>.rowsValidation` |
| `balanced-excluded-entry` | rows ARRAY | `<voucher>.rowsValidation` |
| `single-row-side-exclusive` | rows ARRAY | `<voucher>.rowsValidation` |
| `no-extra-rows-when-single-voucher` | rows ARRAY | `<voucher>.rowsValidation` |

Two helpers, both requiring `function` not arrow (`this` is yup's test ctx):
`rowFieldError(ctx, field, msg)` and `voucherRuleError(ctx, msg)`.

## Four things that were NOT understood before this pass

1. **`recon-field` read a value that is stale at validation time.** It keyed on
   `reconAccountName`, but `AccReactSelectInputController` commits `scbId`
   through RHF's own `onChange` and only then calls `onChangeHandler` →
   `searchableDropdownHandler` → a **bare `setValue`** for `reconAccountName`.
   yup snapshots values synchronously, so the name was always one tick behind.
   **Any recon rule must key on `scbId` / `offset_scbId`.** A `trigger()`-based
   fix would have failed on this alone.

2. **The shipped `dr-or-cr` `trigger` was off by one keystroke.**
   `CommonInputFields.jsx` fires `onChangeCustom(e)` **before** `rest.onChange(e)`,
   so anything validating from a custom handler reads the pre-keystroke value.
   The old note's "verified: type 100 → clears" passed only because *100* is
   three characters. **Never validate from an `onChangeCustom`.**

3. **`dr-or-cr` was MASKING the other four.** `@hookform/resolvers` reduces
   yup's `inner` with first-error-wins per path (`if(e[r.path]||...)`). Five
   rules on one path meant only the first failing one was ever reachable — the
   others were effectively dead, not merely "latent".

4. **An array-level error ANNIHILATES every row error beneath it.**
   `toNestError` does `set(errors, arrayPath, {message,type})`, replacing the
   array. So while a voucher was unbalanced, **no per-row error rendered at
   all**. Proven both ways: pathing to a sibling key (`rowsValidation`) instead
   lets both coexist. This is why the voucher-wide rules do **not** live on
   `moduleWiseTransactionDetails` any more.

## `Voucher365.jsx` consequences

- The `rowErrorMessage`/`rowErrorType` derivation, the four
  `rowErrorType !== '...'` render blocks and the `ErrorUI` component are all
  **deleted** — they existed only to route one row-level message to the right
  cell. Each rule now renders under its own field.
- `errorCheckingKeys` gained `scbId` / `offset_scbId` so the S/C/E message is
  still visible on the closed Account Details cell. `OverlayInput` renders
  `errorMessages[0]`, so `chartofAccountId` stays first.
- `totalMisMatchError` now reads `[VOUCHER_RULE_ERROR_KEY]`, exported from the
  schema so the two cannot drift.

### `deps` on the amount cells — and why not a trigger
`dr-or-cr` is reported on `drAmount` but satisfiable from **either** side, so
filling Cr left a stale message under Dr. Fixed with
`rules={{ deps: [...] }}` on both amount inputs. RHF runs `deps` **after** the
commit, which is exactly what makes it correct where an `onChangeCustom`
trigger was not. (`rules` is not destructured by `CommonInputFields`, so it
falls through `...rest` → `CustomInput` → `Controller`.)

### The array-level effect — three gates, all load-bearing
```js
useEffect(() => {
  if (lastArrayRuleInputs.current === arrayRuleInputs) return; // 1
  lastArrayRuleInputs.current = arrayRuleInputs;
  if (!isSubmitted) return;                                    // 2
  trigger(rowIndexKey);                                        // 3
}, [arrayRuleInputs, isSubmitted, rowIndexKey]);
```
1. **Signature gate** — without it, `isSubmitted` flipping on a failed submit
   fires the effect in *every* voucher: 50 full resolver runs, all redundant.
2. **isSubmitted** — mode is `onSubmit`, so before the first submit RHF
   validates nothing on change either. Zero cost during normal entry.
3. **`trigger(rowIndexKey)` — the VOUCHER path, never the details array.**
   A field-array name routes through `updateFieldArrayRootError`, which moves
   the message to `.root` where `totalMisMatchError` cannot see it (observed:
   the error vanished entirely). The voucher path takes the plain `set`/`unset`
   branch — a clean wholesale refresh of one voucher, leaving siblings intact.

An effect, not a handler call, for reason 2 in the section above.

## Payload is unchanged — verified, not assumed
`handleSubmit` hands `onValid` the **resolver's cast values**, so a schema shape
change can leak into the payload. Diffed old vs new resolver output on a valid
voucher: identical, no keys added or removed. `scbId`/`offset_scbId` were
already form fields; yup omits keys whose cast returns `undefined`.
`rowsValidation` is an error path only — never in the schema shape.

## How this was verified
A headless harness driving **real RHF + real resolver + the real bundled
schema** — no React, no browser. `createFormControl` is exported from
`react-hook-form`; bundle the schema with the repo's own esbuild
(`--loader:.js=jsx`) to get past its relative imports.

Two traps that make such a harness silently lie:
- **`handleSubmit` pushes `isSubmitted` through `_subjects.state`**, which only
  React consumes. Without a subscriber it stays `false`, `skipValidation`
  returns true and **no validation runs at all** — every error looks stuck.
  Subscribe and merge into `_formState`, and set `_proxyFormState.errors = true`.
- **`trigger(deps)` is fire-and-forget** (not awaited) inside `onChange`, so a
  read taken immediately after is one step behind. Flush timers before asserting.

Final state: 19/19 assertions, covering set → clear → **re-set** for every rule
(a `clearErrors` shortcut passes the first two and silently breaks the third).

## Second pass, same day — single voucher brought in line

### Balance is inline on BOTH forms now, not a toast
`useVoucherSubmit.js` enforced the three balance conditions with `toast.error`
**after** the user pressed Submit/Update. They are yup rules on the row array in
`SingleVoucherValidation.js` now — `total-positive`, `balanced-entry`,
`balanced-excluded-entry` — reported under that file's own
`VOUCHER_RULE_ERROR_KEY` (`rowsValidation`, same trick, same reason) and
rendered on the totals row by `EntryTotals.jsx`, matching batch.

Being in the resolver means `submitHandler` is never reached while any of them
fails, so the three toasts were removed. Their copy moved from
`SUBMIT_MESSAGES` to `VALIDATION_MESSAGES` and lost its "Error!" prefix, which
read wrong under a field.

`Journals/index.jsx` carries the twin of Voucher365's clearing effect. Both now
`trigger` **the error key itself** (`<voucher>.rowsValidation` / `rowsValidation`)
rather than the parent path — same result, but it can only ever touch that one
message. Verified both targets preserve sibling errors; the narrow one is just
strictly safer.

### The recon dead end (both forms)
Picking a recon GL whose mapped-party list comes back **empty** left the row
unsubmittable with nothing explaining why: the S/C/E control renders readOnly
(no options) while the S/C/E-required rule still fails.
`useNoMappedReconAccountAlert.js` (shared) fires a Swal once per URL, gated on
`isSuccess` so an in-flight or failed request never counts as "nothing mapped".
Edit-hydration loads these lists through its own axios calls, not this query, so
reopening a saved voucher never pops it.

**Worse: switching to a NON-recon account did not clear the requirement.**
Neither form reset the recon flags in the else branch —
batch left `reconGLType` set, single left `isReconGL`/`reconGlFor`/`reconGlId`
set — so the rule kept demanding a party the (now empty) control could not
offer. Fixed in all four entry points: `handleCOA_detail`,
`handleCOAfromSearchModal` (batch), `getSelectedValueGlName` including its
clear-the-account early return, and `getItemFromParentGlTable` (single).

Single also never cleared `scbId` on an account change at all, so a stale party
id was submitted while the dropdown showed nothing selected. Batch had always
done this via `reconTypeHandler`.

Each of those paths ends with `if (isSubmitted) trigger(<scbId path>)` — every
write in them is a bare `setValue` (no revalidation), and the error lives on
`scbId` while the field the user changed is the account number. **Gated on
isSubmitted**: forcing validation before the first submit would invent a
"required" error for a party the user has not been asked for yet.

### `deps` now covers the COA rules too
`chartofAccountId` / `offset_chartofAccountId` become required as soon as their
side has an amount, but that rule does not live on the field the user typed in.
The amount cells' `deps` therefore list the COA field alongside the opposite
amount. General rule: **every field a rule READS but does not LIVE ON must be in
that field's `deps`**, or the message goes stale.

### Traps hit in this pass
- `isSubmitted` was first declared *below* `handleCOA_detail` in `Voucher365.jsx`.
  It works (the handler is a closure called after render) but is a TDZ trap;
  hoisted next to the other hooks.
- I wrote a `setModalRowIndex` that does not exist. **`no-undef` caught it** —
  the build would not have, exactly as [[cherry-pick-import-block-hazard]] warns.
- **SearchModal is deprecated in the VOUCHER module** (confirmed by the user
  2026-09-13) — commented out rather than deleted, because it may come back.
  So both search-modal account paths are currently dead:
  `OverlayContainer.jsx`'s `<SearchModal>` is commented, and that block is the
  **only** call site of `autoCompleteSearchModalHandler`, which makes batch's
  `handleCOAfromSearchModal` unreachable; single's `getItemFromParentGlTable`
  is destructured but unused, and its own `<SearchModal>` in
  `Journals/index.jsx` is commented too. `GetChartOfAccountForSearching` has
  no consumer but `SearchModal.jsx` itself.
  SearchModal is still LIVE outside the voucher module (Supplier, Customer,
  GLindicator, ReportBuilder, CommonFilterFields, …) — it is not globally dead.
  **The recon-clearing fix was applied to both dead handlers anyway**, so that
  uncommenting them cannot silently reintroduce the stale-recon-state bug. Do
  not "clean them up" as unused, and do not go verifying whether
  `GetChartOfAccountForSearching` returns `reconGLFor` — moot while it is
  commented. (The commented call does pass `customQuery="&isReconGL="`, which
  hints the endpoint is recon-aware, but that is unconfirmed.)

## Still open (pre-existing, not regressions)
- **`balanced-voucher` (voucher-object test) is dead** — it reads
  `totalDrAmount`/`totalCrAmount`, which are display-only inputs that never
  write to form state, so it always passes. Wiring those totals into form state
  would arm an invisible submit blocker.
- Single voucher's own row rules were already field-pathed and were not
  touched. Its `chequeAllOrNone` uses flat names, so emptying the cheque
  section may leave sibling errors on screen — untested here.
