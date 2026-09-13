# `AutoComplete`'s `getSelectedValue` is NOT user-only — the replay trap

Found 2026-09-13 the hard way: a one-line addition to single voucher's account
handler silently blanked every saved S/C/B party in edit mode and made saved
vouchers un-updatable. Shipped in `0ceef8986`, fixed same day.

## The mechanism

`CommonInputFields.jsx`'s `AutoComplete` has an effect keyed on
`onPasteAutoFill && options?.length > 0 ? debouncedSearchTerm : null`. When the
options list arrives the dep flips `null → <term>`, the effect runs, and it
calls **`getSelectedValue(matchedOption)`** — with no check for whether a human
did anything.

`EntryRow.jsx` passes bare `onPasteAutoFill`, so in single-voucher EDIT mode
this fires **once per row** a beat after hydration:

```
values hydrate row (accountNo, scbId, reconGlId)
  -> fetchAccountDetails loads scbDropdown
  -> party renders correctly            <-- "it shows for a moment"
  -> GetGlForVoucherEntry resolves, options.length > 0
  -> effect fires -> getSelectedValueGlName(realGlObject, base)
  -> whatever that handler clears, is now cleared   <-- "...then it empties"
```

**Anything destructive in a `getSelectedValue` handler must first prove the
selection actually CHANGED.** The handler cannot assume a user triggered it.

## The discriminator must be `reconGlId`, NOT `accountNo`

The obvious guard is wrong, and wrong *silently*: `AutoComplete`'s
`handleOnChange` calls `onChange(selected.value)` **before**
`getSelectedValue(...)`, and RHF writes `_formValues` synchronously inside that
— so on a genuine user pick `getValues(accountNo)` **already equals**
`obj.accountNo`. An accountNo comparison is therefore *always* "unchanged",
which disables every clear/refetch and re-breaks the original bug.

`reconGlId` works because the handler writes it *later in its own body*, so at
comparison time it still holds the previous account's value on **both** paths:

```js
const previousReconGlId = getValues(`${index}.reconGlId`) || null;
const nextReconGlId = obj?.isReconGL ? obj?.chartOfAccountId || null : null;
const reconChanged = String(previousReconGlId ?? '') !== String(nextReconGlId ?? '');
```

Verified across all 9 call shapes (hydration replay recon + non-recon, A→B,
recon→plain, plain→recon, same-account re-pick, plain→plain, and both create-mode
cases).

## Three symptoms, one cause
1. **Party resets** — the unconditional `setValue(scbId, null)`.
2. **Duplicate `DropdownForEmployee` / `DropdownForCustomers`** — the replay also
   ran `setReqUrl(...)`. Two independent fetch layers exist and cannot dedupe
   each other: `fetchAccountDetails` uses raw axios with a `Map` created *inside*
   the call, invisible to React Query, which `useGET(reqUrl)` then misses. The
   **Employee** duplicate was new (Employee had been absent from the old URL
   chain, so `setReqUrl(null)` was a no-op); Customer/Supplier/Bank were
   pre-existing.
3. **"S / C / E account is required" the instant a recon GL is picked** — a
   `trigger()` gated on `isSubmitted`. `trigger()` validates unconditionally and
   `isSubmitted` latches true from the first failed submit, i.e. exactly when
   errors are on screen. **Gate a "clear a stale error" revalidation on the error
   actually existing** (`get(errors, path)`), never on `isSubmitted` — that makes
   it clear-only and it can never invent an error the user has not earned.
   (`isSubmitted` remains correct for the voucher-wide balance effects, where the
   message legitimately re-appears as amounts change.)

## Two more things the guard has to cover
- **`setCurrentIndex` must move WITH `setReqUrl`, never separately.**
  `useReconDropdown` writes the query result to `${currentIndex}.scbDropdown`;
  advancing the index alone lands one row's party list on another row.
- **`setReqUrl(null)` in the non-recon branch must be gated too** — ungated it
  fired on every non-recon row's replay and cancelled a recon row's in-flight
  fetch.

## Related pre-existing bugs found while doing this (NOT fixed)
- `useJournalForm.js` hydrates **`isReconGl`** (lowercase final L) while every
  consumer reads `isReconGL` — schema, submit builder, `prepareData`, the
  handler. The key is dead, so `scbId`'s `.when('isReconGL')` rule is off on
  hydrated rows. That is why the wipe produced silent null party ids rather than
  a validation error. Same typo in the dead `Journals.old.jsx`.
- Same hydration sets **`chartofAccountId` to the PARTY id**
  (`customerId || supplierId || bankAccountId || employeeId`) — byte-identical to
  the `scbId` mapping above it. Looks like a copy-paste; should be the GL id.
- `Journals/logic/prepareData.js`'s `fieldMap` omits **Employee**, so saving a
  template from an employee-recon row drops the party. Same drift class
  `Helpers365/reconDropdownUrl.js` exists to end — it should use that map.
- `useReconDropdown`'s `reqUrl`/`currentIndex` are single-valued for N rows —
  the same smell as batch's `reconGLdropDownURL`. Pairing the two setters narrows
  it; a real fix keys the fetch per row.
- `CommonInputFields.jsx` has two byte-identical `onPasteAutoFill` effects; the
  first is dead (its dep is `data`, which is permanently undefined when
  `options` is passed).

## The general fix, deliberately not taken yet
`AutoComplete` could track whether the user has typed (`hasUserTypedRef`, set in
`_handleInputChange`, checked at the top of both `onPasteAutoFill` effects). That
fixes the whole class for all ~21 consumers at once — but some filter screen may
be relying on the replay to restore state, so it needs its own regression pass.
