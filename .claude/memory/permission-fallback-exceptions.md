# Permission Fallback Exceptions

## `useAccessPermission.js` — TaxPermission is deny-by-default, everything else is allow-by-default
`src/accounting/hooks/useAccessPermission.js` has a "deployment transition" fallback: when a menu has no `componentCodes` assigned yet (backend hasn't configured permissions for that menu), it returns `true` for **every** permission (View/Add/Update/Delete/Download, and the generic `hasPermission` for a passed-in `componentCode`) — this is intentional, so the app doesn't lock users out while permissions are still being rolled out menu-by-menu.

**Exception, added per explicit user instruction**: `AccountingComponentCode.TaxPermission` returns `false` in that same fallback branch, not `true`:
```js
if (!menuComponentCodes)
  return {
    hasViewPermission: true,
    hasAddPermission: true,
    hasUpdatePermission: true,
    hasDeletePermission: true,
    hasDownloadPermission: true,
    // TaxPermission is exclusively backend-driven - deny by default when
    // componentCodes haven't arrived yet, rather than defaulting to allowed.
    hasPermission: componentCode !== AccountingComponentCode.TaxPermission
  };
```
**Why**: TaxPermission gates a specific, backend-controlled feature (the Ex. Tax / exclude-from-tax-accounting UI), not a generic CRUD action — showing it before the backend has actually granted it is wrong, unlike the generic permissions where "show it until backend catches up" is the accepted tradeoff.

This is consumed via `useAccessPermission(AccountingComponentCode.TaxPermission)` → destructure `hasPermission`, renamed per call site: `hasSingleVoucherExcludePermission` (`Journals/index.jsx`), `hasMultiVoucherExcludePermission` (`Voucher365.jsx`), `shouldShowTaxColumn` (`InvoiceCommonDetails.jsx`, `MultiVoucherAttachment.jsx`).

## `PermissionWrapper.jsx` does NOT have this same exception
`src/common/components/AuthorizationComponents/PermissionWrapper.jsx` is a separate, generic component (`<PermissionWrapper componentCode={...}>{children}</PermissionWrapper>`) used elsewhere (e.g. `CommonTable.jsx` action icons; **not** `DataTable`, which since 2026-11-17 gates row actions by `componentCode` through `useComponentCodeCheck` - the `useAccessPermission` rules, TaxPermission carve-out included - see [[voucher-list-permissions]]). Its own fallback still defaults to **allow** for every code, including `TaxPermission` — it was never given the same carve-out.

**Do not reach for `<PermissionWrapper componentCode={AccountingComponentCode.TaxPermission}>` as a shortcut for gating Tax-related UI** — it silently reintroduces the wrong (allow-by-default) behavior. Use the `useAccessPermission` hook + conditional render instead, matching the established convention in `Voucher365.jsx`/`EntryTable.jsx`/`MultiVoucherAttachment.jsx`.
