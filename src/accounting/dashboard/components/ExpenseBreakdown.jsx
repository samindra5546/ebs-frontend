import { useExpenseBreakdown } from '@accounting/dashboard/api/useDashboardData';
import {
  DEFAULT_PL_PERIOD,
  PL_PERIOD_OPTIONS,
  formatMoney,
  getCurrencyCode
} from '@accounting/dashboard/utils/dashboardSummary';
import { useMemo, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { Card } from 'react-bootstrap';
import Select from 'react-select';
import './DashboardFilters.scss';
import { PieCardSkeleton } from './DashboardSkeleton';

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

const ROW_HEIGHT_REM = 1.75;
const MIN_VISIBLE_ROWS = 3;

const formatCompactMoney = (val, currency) => {
  if (val == null) return '—';
  if (Math.abs(val) >= 1_000_000)
    return `${(val / 1_000_000).toFixed(2)}M ${currency}`;
  if (Math.abs(val) >= 1_000) return `${(val / 1_000).toFixed(1)}K ${currency}`;
  return formatMoney(val, currency);
};

const ExpenseBreakdown = () => {
  const [filter, setFilter] = useState(DEFAULT_PL_PERIOD);

  const { breakdown, isLoading, isError } = useExpenseBreakdown(filter);
  const rows = breakdown?.rows ?? [];
  const total = breakdown?.total ?? 0;
  const currency = breakdown?.currency || getCurrencyCode();

  const chartOptions = useMemo(
    () => ({
      chart: { type: 'pie', fontFamily: 'inherit' },
      colors: rows.map((r) => r.color),
      labels: rows.map((r) => r.label),
      dataLabels: { enabled: false },
      plotOptions: {
        pie: { expandOnClick: true }
      },
      legend: { show: false },
      stroke: { width: 0 },
      tooltip: {
        y: { formatter: (val) => formatCompactMoney(val, currency) }
      }
    }),
    [rows, currency]
  );

  const series = rows.map((r) => r.amount);
  const hasData = rows.length > 0 && series.some((amount) => amount !== 0);

  if (isLoading) return <PieCardSkeleton />;

  return (
    <Card className="h-100">
      <Card.Body className="d-flex flex-column">
        {/* Header */}
        <div className="mb-3">
          <h5 className="fw-bold mb-2">Expense Breakdown</h5>
          <Select
            classNamePrefix="select"
            styles={FILTER_SELECT_STYLES}
            options={PL_PERIOD_OPTIONS}
            value={PL_PERIOD_OPTIONS.find((f) => f.value === filter) || null}
            onChange={(opt) => setFilter(opt.value)}
            isSearchable={false}
            menuPortalTarget={document.body}
            menuPosition="fixed"
          />
        </div>

        {isError || !hasData ? (
          <div
            className="d-flex align-items-center justify-content-center text-center"
            style={{
              flex: 1,
              minHeight: 180,
              fontSize: '0.85rem',
              color: isError ? '#e74c3c' : '#6c757d'
            }}>
            {isError
              ? "Couldn't load this data. Try Refresh."
              : 'No data for the selected period'}
          </div>
        ) : (
          <>
            {/* Pie chart — flexShrink 0 so the list growing never squashes it */}
            <div style={{ flexShrink: 0 }}>
              <ReactApexChart
                options={chartOptions}
                series={series}
                type="pie"
                height={240}
              />
            </div>

            <div
              className="d-flex flex-column gap-2 mt-2 dashboard-hide-scrollbar"
              style={{
                flex: '1 1 0',
                minHeight: `${MIN_VISIBLE_ROWS * ROW_HEIGHT_REM}rem`,
                overflowY: 'auto',
                overflowX: 'hidden',
                overscrollBehavior: 'contain'
              }}>
              {rows.map((row) => (
                <div
                  key={row.key}
                  className="d-flex align-items-center justify-content-between">
                  <div
                    className="d-flex align-items-center gap-2"
                    style={{ minWidth: 0 }}>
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
                  <span
                    className="fw-semibold flex-shrink-0 ms-2"
                    style={{
                      fontSize: '0.82rem',
                      minWidth: '6rem',
                      textAlign: 'right'
                    }}>
                    {formatCompactMoney(row.amount, currency)}
                  </span>
                </div>
              ))}
            </div>

            {/* Total */}
            <hr className="my-2" />
            <div className="d-flex align-items-center justify-content-between">
              <span className="fw-bold" style={{ fontSize: '0.9rem' }}>
                Total
              </span>
              <span className="fw-bold" style={{ fontSize: '0.9rem' }}>
                {formatMoney(total, currency)}
              </span>
            </div>
          </>
        )}
      </Card.Body>
    </Card>
  );
};

export default ExpenseBreakdown;
