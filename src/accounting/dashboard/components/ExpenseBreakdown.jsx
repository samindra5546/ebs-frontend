import React, { useMemo, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { Card } from 'react-bootstrap';
import Select from 'react-select';
import { useExpenseBreakdown } from '@accounting/dashboard/api/useDashboardData';
import {
  formatMoney,
  getCurrencyCode
} from '@accounting/dashboard/utils/dashboardSummary';
import { PieCardSkeleton } from './DashboardSkeleton';

const FILTERS = [
  { label: 'This Month', value: 'month' },
  { label: 'This Quarter', value: 'quarter' },
  { label: 'This Year', value: 'year' }
];

const FILTER_SELECT_STYLES = {
  control: (base, state) => ({
    ...base,
    boxShadow: state.isFocused ? 'none' : base.boxShadow,
    borderColor: state.isFocused ? 'var(--focus-highlight)' : base.borderColor,
    cursor: 'pointer'
  }),
  indicatorSeparator: () => ({ display: 'none' }),
  container: (base) => ({ ...base, minWidth: 130, flexShrink: 0 }),
  menu: (base) => ({ ...base, zIndex: 9999 })
};

const CATEGORIES = [
  { key: 'salaries', label: 'Salaries & Wages', color: '#5956E9' },
  { key: 'rent', label: 'Rent & Utilities', color: '#FF6B6B' },
  { key: 'marketing', label: 'Marketing', color: '#FFC542' },
  { key: 'depreciation', label: 'Depreciation', color: '#3CD278' },
  { key: 'other', label: 'Other Expenses', color: '#A78BFA' }
];

// Sample data per filter period
const SAMPLE = {
  month: {
    salaries: 147_300,
    rent: 68_200,
    marketing: 46_600,
    depreciation: 37_800,
    other: 66_767
  },
  quarter: {
    salaries: 441_900,
    rent: 204_600,
    marketing: 139_800,
    depreciation: 113_400,
    other: 200_300
  },
  year: {
    salaries: 1_767_600,
    rent: 818_400,
    marketing: 559_200,
    depreciation: 453_600,
    other: 801_200
  }
};

// Abbreviated amount; currency comes from the active branch.
const formatCompactMoney = (val) => {
  if (val == null) return '—';
  const currency = getCurrencyCode();
  const suffix = currency ? ` ${currency}` : '';
  if (Math.abs(val) >= 1_000_000)
    return `${(val / 1_000_000).toFixed(2)}M${suffix}`;
  if (Math.abs(val) >= 1_000) return `${(val / 1_000).toFixed(1)}K${suffix}`;
  return formatMoney(val, currency);
};

const formatTotal = (val) => formatMoney(val);

const ExpenseBreakdown = () => {
  const [filter, setFilter] = useState('month');

  const { breakdown, isLoading } = useExpenseBreakdown(filter);
  const raw = breakdown ?? SAMPLE[filter];

  const total = useMemo(
    () => CATEGORIES.reduce((sum, c) => sum + (raw[c.key] ?? 0), 0),
    [raw]
  );

  const rows = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        ...c,
        amount: raw[c.key] ?? 0,
        pct: total > 0 ? ((raw[c.key] ?? 0) / total) * 100 : 0
      })),
    [raw, total]
  );

  const chartOptions = useMemo(
    () => ({
      chart: { type: 'pie', fontFamily: 'inherit' },
      colors: CATEGORIES.map((c) => c.color),
      labels: CATEGORIES.map((c) => c.label),
      dataLabels: { enabled: false },
      plotOptions: {
        pie: { expandOnClick: true }
      },
      legend: { show: false },
      stroke: { width: 0 },
      tooltip: {
        y: { formatter: (val) => formatCompactMoney(val) }
      }
    }),
    [total]
  );

  const series = rows.map((r) => r.amount);

  if (isLoading && !breakdown) return <PieCardSkeleton />;

  return (
    <Card className="h-100">
      <Card.Body>
        {/* Header */}
        <div className="mb-3">
          <h5 className="fw-bold mb-2">Expense Breakdown</h5>
          <Select
            classNamePrefix="select"
            styles={FILTER_SELECT_STYLES}
            options={FILTERS}
            value={FILTERS.find((f) => f.value === filter) || null}
            onChange={(opt) => setFilter(opt.value)}
            isSearchable={false}
            menuPortalTarget={document.body}
            menuPosition="fixed"
          />
        </div>

        {/* Pie chart */}
        <ReactApexChart
          options={chartOptions}
          series={series}
          type="pie"
          height={240}
        />

        {/* Breakdown table */}
        <div className="d-flex flex-column gap-2 mt-2">
          {rows.map((row) => (
            <div
              key={row.key}
              className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: row.color,
                    flexShrink: 0
                  }}
                />
                <span
                  className="text-truncate"
                  style={{ fontSize: '0.82rem', color: '#495057' }}>
                  {row.label}
                </span>
              </div>
              <div
                className="d-flex align-items-center gap-3 flex-shrink-0 ms-2"
                style={{ fontSize: '0.82rem' }}>
                <span className="text-muted fw-semibold" style={{ minWidth: '3.5rem', textAlign: 'right' }}>
                  {row.pct.toFixed(1)}%
                </span>
                <span className="fw-semibold" style={{ minWidth: '6rem', textAlign: 'right' }}>
                  {formatCompactMoney(row.amount)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Total */}
        <hr className="my-2" />
        <div className="d-flex align-items-center justify-content-between">
          <span className="fw-bold" style={{ fontSize: '0.9rem' }}>Total</span>
          <span className="fw-bold" style={{ fontSize: '0.9rem' }}>
            {formatTotal(total)}
          </span>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ExpenseBreakdown;
