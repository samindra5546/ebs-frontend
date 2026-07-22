# Asset Group Create — Tree Mapping Page

## File
`src/assetManagement/pages/AssetGroup/AssetGroupCreate.jsx`

## Two different, easily-confused endpoints
- `API.CreateAssetGroup_Tree` (`ChartofAccount/GetChartOfAccountAssetTree`, accounting-side, in `src/assetManagement/api/endPoint.js`) — the **create page's** tree source. Returns the Chart-of-Accounts tree with an `IsMapped` flag per node: `{id, accountNo, accName, accTypeId, accTypeName, accLevel, isParent: 'P'|'C', branchId, IsMapped, chartOfAccountTrees: [...]}`. `chartOfAccountTrees` is the nesting key; the API's own `accParentId`-equivalent is not reliable/present, so the tree parent id is tracked via recursion (`flattenTree`'s `parentId` param), not read off the node.
- `API.AssetGroup_Tree` (`AssetGroup/Tree`) — a **different** endpoint for the **list/view page**, returns already-created Asset Group records (`isParentGroup` boolean, `children`, `assetGroupCode`/`assetGroupName`, per-node GL config fields already populated). **Do not use this for the create page** — an earlier pass in this session did, by mistake, and had to be reverted.

Was also briefly implemented against a hypothetical `AssetGroup_Tree`-shaped response before the mistake was caught — if this page's shape changes again, verify against a real response sample before assuming, this has flip-flopped twice already.

## Checkbox model: parent state is derived, never stored
Only leaf ("C") node ids live in `checkedIds` state. A parent ("P") node's checked state is **computed on every render**, not stored:
```js
const isNodeChecked = (node) => {
  if (node.isParent === 'C') return !!checkedIds[node.id];
  const children = node.chartOfAccountTrees ?? [];
  return children.length > 0 && children.every(isNodeChecked); // [] .every() is true - must guard length > 0
};
```
This gives both cascade directions for free with no extra propagation code:
- Checking every leaf under a parent auto-checks the parent (all-children-checked derives to true).
- Unchecking any single one of those leaves auto-unchecks the parent again.
- Clicking a parent's own checkbox still cascades explicitly to all its leaf descendants (`collectLeafIds` + `toggleChecked`), toggling to the opposite of the parent's current *derived* state.

## Submission: pruned nested tree, not a flat array
`assetGroupCode` is **never sent** — backend-generates it. `parentAssetGroupId` and `chartOfParentAccountId` are **always sent as `null`** — resolved by a separate, not-yet-built form-builder API, not by this page.

```js
// A checked node becomes its own top-level payload entry only if its
// nearest ancestor isn't ALSO checked - otherwise it's nested inside
// that ancestor's own `children`.
const collectTopLevelChecked = (nodes) =>
  (nodes ?? []).flatMap((node) =>
    isNodeChecked(node) ? [node] : collectTopLevelChecked(node.chartOfAccountTrees ?? [])
  );
```
`buildAssetGroupNode` recurses, filtering each node's own `chartOfAccountTrees` to only its *checked* children (`.filter(isNodeChecked)`) and nesting them under `children: [...]`. Net effect: one lone checked leaf submits as `[{leaf, children: []}]`; a parent with all direct children checked auto-becomes the sole top-level entry with those children nested inside it; a parent with only some children checked stays unchecked itself, and each checked child submits as its own separate top-level entry.

Parent ("P") entries carry `isParentGroup: true` and `chartOfAccountId: node.id` (same as leaves), but `assetType`/`description`/all GL id fields are forced to `null` — there are no input cells for parent rows (no Type/GL/Description columns render when `!isLeaf`).

## Columns (current set)
Checkbox (hidden when `IsMapped`) | expand/collapse (P rows with children) | Account Name (Code) | Type (static dropdown: `Tangible=1`/`Intangible=2`, **not** a GL lookup) | Depreciation Expense GL → `depreciationExpenseAccId` | Accumulated Depreciation GL → `accumulatedDepreciationAccId` | Gain/Loss GL → `gainLossAccId` | Revaluation Reserve GL → `revaluationReserveAccId` | Description → `description`

The 4 GL dropdowns share one `glOptions` list (fetched once via `ACCOUNTING_API.GlCode?getAll=true&isActive=true`, cross-module accounting axios instance per [[asset-management-guide]]'s established pattern), each with a computed `displayLabel` (`accName (accountNo)`) since `AccReactSelectInputController`'s `asyncOptionsUrl` path only supports a single raw field as label — pre-fetching and pre-mapping into `options` is the workaround.

**Naming history**: "Depreciation GL" (as a separate column) was removed; what's now "Depreciation Expense GL" *is* the renamed former "Expense GL" column, redirected from `revaluationReserveAccId` (wrong, from an earlier round) to `depreciationExpenseAccId` (correct). Gain/Loss GL, Revaluation Reserve GL, and Description are new additions.

## Performance: don't subscribe to `formState.errors` in a large dynamic-row form
This page has `hundreds` of dynamically-named RHF fields (`assetType_<nodeId>`, `depreciationExpenseAccId_<nodeId>`, etc., one set per leaf row). `CommonInputFields`' text/textarea inputs (`CustomInput` in `CommonInputFields.jsx`) call `control.setError(name, null)` on **every keystroke** — and RHF's `setError` broadcasts to every component that reads `formState.errors`, regardless of whether the error value actually changed. Destructuring `formState: { errors }` at the top of this component meant every keystroke in the Description field re-rendered the *entire* table (re-running `isNodeChecked` recursively for every parent row, re-mounting every react-select dropdown).

Fixed since this form has no yup resolver (`errors` was never going to hold a real validation message anyway):
```js
const { control, handleSubmit, reset } = useForm({ defaultValues: {} });
const errors = useMemo(() => ({}), []); // stable object, never subscribes to formState
```
**Apply this same fix to any other page with a large/dynamic-row form built on `CommonInputFields`** if typing feels laggy — check first whether the form actually has a resolver before removing the real `errors` (if it does, this fix doesn't apply as-is; the error display is real and needed).
