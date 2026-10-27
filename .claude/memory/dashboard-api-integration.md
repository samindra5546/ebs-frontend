---
name: dashboard-api-integration
description: Dashboard API wiring, skeleton loaders, React Query v4 isFetching fix, and UI layout fixes for FinancialMetricCard/ProfitLoss/ExpenseBreakdown
metadata:
  type: project
---

# Dashboard API Integration

## Files
- `src/accounting/dashboard/api/useDashboardData.js` — 4 custom hooks wrapping `useGET`
- `src/accounting/dashboard/components/DashboardSkeletons.jsx` — 4 skeleton components
- `src/accounting/api/endpoints.js` — 4 endpoint constants appended
- `src/accounting/pages/dashboard/AccountingDashboard.jsx` — 6 metric cards loop with `useDashboardSummary`. Route `/accounting-dashboard` (menu-permission gated) since 2026-10-27; it was `src/common/pages/Home/HomePage.jsx` at `/` before that - see [[landing-page]]
- `src/accounting/dashboard/components/RevenueExpensesTrend.jsx`
- `src/accounting/dashboard/components/ProfitLossSummary.jsx`
- `src/accounting/dashboard/components/ExpenseBreakdown.jsx`
- `src/accounting/dashboard/components/FinancialMetricCard.jsx`

## API Endpoints
```js
DashboardSummary:    `api/Dashboard/Summary`
DashboardTrend:      `api/Dashboard/RevenueExpensesTrend`
DashboardProfitLoss: `api/Dashboard/ProfitLossSummary`
DashboardExpense:    `api/Dashboard/ExpenseBreakdown`
```

## Architecture
- 6 metric cards → one shared `DashboardSummary` endpoint
- Trend / P&L / Expense → each re-fetches when period filter changes (period as query param)
- All components keep `SAMPLE` constants as fallback (`trend ?? SAMPLE[period]`) — UI works before backend exists

## CRITICAL: React Query v4 isFetching vs isLoading

**Problem:** In React Query v4, when `enabled: false` (condition param = false) with no cached data, `isLoading` is `true` forever — query never runs so status stays `'loading'`.

**Fix:** Use `isFetching` instead of `isLoading` in dashboard hooks. `isFetching` is `false` when the query is disabled.

Applied in:
- `src/accounting/hooks/use-get.hook.js` — added `isFetching` to destructure and return value
- `src/accounting/dashboard/api/useDashboardData.js` — all 4 hooks use `isFetching` not `isLoading`

```js
// use-get.hook.js — isFetching now returned
const { data, isLoading, isFetching, isError, error, isSuccess, refetch } = useQuery(...)
return { data, isSuccess, isLoading, isFetching, isError, error, refetch };

// useDashboardData.js — use isFetching
const { data, isFetching, isError } = useGET(API.DashboardSummary, null, false);
return { summary: data?.data ?? null, isLoading: isFetching || simLoading, isError };
```

**Why:** `isLoading` = React Query internal status (true even when disabled). `isFetching` = "is there an active network request" (false when disabled).

## Dev Skeleton Simulation

`SIMULATE_LOADING_MS` constant in `useDashboardData.js` (top of file):
- Set `> 0` (e.g. `3000`) to force skeleton display for N ms — lets you verify skeleton UI without a real backend
- Set to `0` once backend is ready
- Works alongside `isFetching` — `isLoading: isFetching || simLoading`

Currently: APIs disabled (`condition = false`), `SIMULATE_LOADING_MS = 3000`. Skeleton shows 3s then SAMPLE data.

**To enable real APIs:** remove `false` condition from each hook call + set `SIMULATE_LOADING_MS = 0`.

## Skeleton Components (`DashboardSkeletons.jsx`)
- `MetricCardSkeleton` — icon circle + label + value placeholders
- `ChartCardSkeleton` — side-by-side header (title + Select stub), full-height chart area
- `ListCardSkeleton` — stacked header (title then full-width Select stub), rows with 2 lines (label+icon / amount)
- `PieCardSkeleton` — stacked header, circle with `width: 160, maxWidth: '100%', aspectRatio: '1/1'` (NO fixed height — prevents oval), 5 breakdown rows

**PieCardSkeleton circle rule:** Never set a fixed `height` alongside `aspectRatio` — fixed height overrides aspect-ratio when width is constrained, making it oval. Use only `width` + `maxWidth: '100%'` + `aspectRatio: '1/1'`.

## Dropdown Filters (react-select, not Form.Select)
All 3 chart components use `react-select` with:
```jsx
<Select
  classNamePrefix="select"        // picks up _form-react-select.scss theming
  menuPortalTarget={document.body}
  menuPosition="fixed"            // prevents clipping at any screen size
  isSearchable={false}
/>
```

`FILTER_SELECT_STYLES` override: `container minWidth: 130`, `indicatorSeparator hidden`, focus border `var(--focus-highlight)`.

## P&L Row Layout Fix
At 1024px, long BDT amounts wrap. Fixed by changing each row from side-by-side to stacked column:
- Line 1: `d-flex justify-content-between` — label (left) + TrendIcon (right)
- Line 2: amount `textAlign: 'right'` on its own line

## FinancialMetricCard BreakdownSubInfo Overlap Fix
At narrow widths, label and BDT value overlap. Fix in `BreakdownSubInfo`:
- `gap: '0.5rem'` on row — always minimum space
- `flexShrink: 0` on value span — BDT amount never gets squeezed
- `minWidth: 0` + `overflow: hidden` + `textOverflow: ellipsis` on label span — truncates gracefully

## API Field Keys (DashboardSummary)
`totalRevenue`, `totalExpenses`, `netProfit`, `changeInAsset`, `changeInLiability`, `cashAndCashEquivalent`

Each key returns `{ value: number, subInfo: { type, pct, direction, compareLabel } | { type, rows } }`.
