import CommonTooltip from '@accounting/components/common/CommonTooltip';
import { useExpenseBreakdown } from '@accounting/dashboard/api/useDashboardData';
import {
  DEFAULT_PL_PERIOD,
  PL_PERIOD_OPTIONS,
  formatMoney,
  getCurrencyCode,
  withDrCr
} from '@accounting/dashboard/utils/dashboardSummary';
import formatTransaction from '@accounting/pages/reports/transactionHelper';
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
  const { transactionType } = formatTransaction(0, Number(val));
  const abs = Math.abs(val);
  if (abs >= 1_000_000)
    return withDrCr(
      `${(abs / 1_000_000).toFixed(2)}M`,
      transactionType,
      currency
    );
  if (abs >= 1_000)
    return withDrCr(`${(abs / 1_000).toFixed(1)}K`, transactionType, currency);
  return formatMoney(val, currency);
};

/**
 * Full, comma-grouped amount for the hover bubble - or '' when the compact form
 * already IS the full figure (values under 1K), so no tooltip is shown.
 */
const amountTooltip = (val, currency) => {
  if (val == null) return '';
  const full = formatMoney(val, currency);
  return formatCompactMoney(val, currency) === full ? '' : full;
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
        y: {
          // The series carries magnitudes (see `series` below), so read the real
          // signed amount back off the row to keep the tooltip consistent with
          // the list below. For pie/donut ApexCharts calls this formatter as
          // formatter(value, { ...w, seriesIndex: i }).
          formatter: (val, opts) => {
            const row = rows[opts?.seriesIndex];
            return formatCompactMoney(row ? row.amount : val, currency);
          }
        }
      }
    }),
    [rows, currency]
  );

  /**
   * ApexCharts clamps negative pie values to zero (`Utils.negToZero`) before it
   * computes slice angles, so a series of negative amounts makes the total 0,
   * every angle 0, and the chart renders blank. Expenses come back negative by
   * the API's sign convention, so the pie is fed MAGNITUDES while the row list
   * and the total keep the signed values exactly as returned.
   */
  const series = useMemo(() => rows.map((r) => Math.abs(r.amount)), [rows]);
  const hasData = series.some((amount) => amount > 0);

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
              color: isError ? 'var(--danger)' : 'var(--text-muted)'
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
                      style={{ fontSize: '0.82rem', color: 'var(--text-main)' }}>
                      {row.label}
                    </span>
                  </div>
                  {/* The row shows an abbreviated amount (8.00M BDT), so the
                      exact figure is offered on hover - same tooltip component
                      the table action buttons use. `text` is left empty when
                      the amount was not abbreviated, which CommonTooltip
                      treats as "no bubble" rather than repeating itself.
                      flex-shrink-0 has to stay on the FLEX ITEM (now the
                      wrapper), or a long label squeezes the amount. */}
                  <div
                    className="flex-shrink-0 ms-2"
                    style={{ minWidth: '6rem' }}>
                    <CommonTooltip text={amountTooltip(row.amount, currency)}>
                      <span
                        className="fw-semibold d-block text-end"
                        style={{ fontSize: '0.82rem' }}>
                        {formatCompactMoney(row.amount, currency)}
                      </span>
                    </CommonTooltip>
                  </div>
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
