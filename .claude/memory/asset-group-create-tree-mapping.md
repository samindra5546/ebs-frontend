# Asset Group Create — Tree Mapping Page

## File
`src/assetManagement/pages/AssetGroup/AssetGroupCreate.jsx`

## Two different, easily-confused endpoints
- `API.CreateAssetGroup_Tree` (`ChartofAccount/GetChartOfAccountAssetTree`, accounting-side, in `src/assetManagement/api/endPoint.js`) — the **create page's** tree source. Returns the Chart-of-Accounts tree with an `IsMapped` flag per node: `{id, accountNo, accName, accTypeId, accTypeName, accLevel, isParent: 'P'|'C', branchId, IsMapped, chartOfAccountTrees: [...]}`. `chartOfAccountTrees` is the nesting key; the API's own `accParentId`-equivalent is not reliable/present, so the tree parent id is tracked via recursion (`flattenTree`'s `parentId` param), not read off the node.
- `API.AssetGroup_Tree` (`AssetGroup/Tree`) — a **different** endpoint for the **list/view page**, returns already-created Asset Group records (`isParentGroup` boolean, `children`, `assetGroupCode`/`assetGroupName`, per-node GL config fields already populated). **Do not use this for the create page** — an earlier pass in this session did, by mistake, and had to be reverted.

Was also briefly implemented against a hypothetical `AssetGroup_Tree`-shaped response before the mistake was caught — if this page's shape changes again, verify against a real response sample before assuming, this has flip-flopped twice already.

## Checkbox model: parent state is derived, never stored, never clickable (2026-09-02)
Only leaf ("C") node ids live in `checkedIds` state. A parent ("P") row renders a **disabled** checkbox whose state is computed on every render: checked when every leaf under it is checked, `indeterminate` (via a callback ref) when only some are. `toggleChecked` early-returns for non-leaf nodes — the old click-to-cascade on parents is gone per user instruction. Mapped (`IsMapped: true`) rows render no checkbox at all.

## Submission: unmapped ancestors wrap the selected leaves (2026-09-02)
Decided per subtree by walking down from the tree root and skipping through mapped nodes (confirmed with the user 2026-09-02 via the Intengibel Assets 12200 → 12201 → leaf example, where 12200 sits under the *mapped* root 12000 yet must still be sent):
- **First time** — the topmost `IsMapped: false` ancestor of a selected leaf is the payload entry, with every unmapped parent below it nested through `children` down to the selected leaves. A parent goes whenever **any** descendant is selected — not only when all are. The "root" here is the first unmapped node on the way down, NOT the absolute tree root (a mid-session attempt to key it on "every ancestor from the absolute root is unmapped" was wrong and reverted).
- **Second time** — the selected leaf's immediate parent is `IsMapped: true`: the leaf is its own flat top-level entry; no parent details are sent.

```js
const collectTopLevelEntries = (nodes, parentNode = null) =>
  (nodes ?? []).flatMap((node) => {
    if (!hasCheckedDescendant(node)) return [];
    if (node.IsMapped) return collectTopLevelEntries(node.chartOfAccountTrees ?? [], node);
    return [{ node, parentNode }];
  });
```
`buildAssetGroupNode(node, parentNode, formValues)` nests `chartOfAccountTrees.filter(hasCheckedDescendant)` under `children`.

**`parentAssetGroupId` is always the immediate parent node's own `assetGroupParentId`** (`parentNode?.assetGroupParentId ?? null`) — explicit user rule, confirmed by the value they had hardcoded while testing (`a7ca6100…`, which is exactly the parent P node's `assetGroupParentId` for the unmapped leaves in the sample). **`null` here is a signal, not a gap**: it tells the backend the immediate parent is not mapped yet, so the backend creates/resolves it. In the sample, `Computer & Accessories` (parent 12102 unmapped, grandparent 12100 mapped) therefore ships as a flat leaf with `parentAssetGroupId: null`.

`assetGroupCode` IS sent for leaves now (required text input, max 3 chars); `chartOfParentAccountId` is the node's own id for parents and the node's `chartOfParentAccountId` for leaves.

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
