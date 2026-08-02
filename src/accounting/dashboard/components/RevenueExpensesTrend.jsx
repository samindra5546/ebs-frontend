import { ThemeContext } from '@/context/ThemeContext';
import { useRevenueExpensesTrend } from '@accounting/dashboard/api/useDashboardData';
import { formatMoney } from '@accounting/dashboard/utils/dashboardSummary';
import { useContext, useEffect, useMemo, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { Card } from 'react-bootstrap';
import Select from 'react-select';
import { ChartCardSkeleton } from './DashboardSkeleton';

const PERIODS = [
  { label: '3 Months', value: 3 },
  { label: '6 Months', value: 6 },
  { label: '12 Months', value: 12 }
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

const EMPTY_TREND = { categories: [], revenue: [], expenses: [] };

const formatAmount = (val) => {
  if (val == null) return '';
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1_000) return `${(val / 1_000).toFixed(0)}K`;
  return String(val);
};

const RevenueExpensesTrend = () => {
  const [period, setPeriod] = useState(6);
  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';
  const [primaryColor, setPrimaryColor] = useState('#5956E9');

  const { trend, isLoading, isError } = useRevenueExpensesTrend(period);

  useEffect(() => {
    if (isDark) {
      setPrimaryColor('#10b981');
    } else {
      const computed = getComputedStyle(document.documentElement)
        .getPropertyValue('--primary')
        .trim();
      setPrimaryColor(computed || '#5956E9');
    }
  }, [isDark]);

  const chartData = trend ?? EMPTY_TREND;
  const monthLabels = chartData.categories;

  const labelColor = isDark ? 'rgba(255,255,255,0.7)' : '#495057';

  const options = useMemo(
    () => ({
      chart: {
        type: 'line',
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: 'inherit'
      },
      stroke: {
        // curve: 'smooth',
        width: [3, 3],
        curve: 'straight'
      },
      colors: [primaryColor, '#e74c3c'],
      markers: {
        size: 4,
        hover: { sizeOffset: 2 }
      },
      xaxis: {
        categories: monthLabels,
        axisBorder: {
          show: true,
          color: isDark ? 'rgba(255,255,255,0.15)' : '#dee2e6'
        },
        axisTicks: {
          show: true,
          color: isDark ? 'rgba(255,255,255,0.15)' : '#dee2e6'
        },
        labels: { style: { fontSize: '12px', colors: labelColor } }
      },
      yaxis: {
        labels: {
          formatter: formatAmount,
          style: { fontSize: '12px', colors: labelColor }
        },
        axisBorder: {
          show: true,
          color: isDark ? 'rgba(255,255,255,0.15)' : '#dee2e6'
        }
      },
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        offsetY: 4,
        labels: { colors: labelColor },
        markers: { width: 10, height: 10, radius: 2 }
      },
      tooltip: {
        y: {
          formatter: (val) => formatMoney(val)
        }
      },
      grid: {
        borderColor: '#f1f1f1',
        strokeDashArray: 4
      },
      dataLabels: { enabled: false }
    }),
    [monthLabels, primaryColor, isDark, labelColor]
  );

  // Gate on isLoading alone — `&& !trend` kept the stale chart on screen during
  // a refetch (cached data is still present), so Refresh looked like a no-op.
  if (isLoading) return <ChartCardSkeleton />;

  const series = [
    { name: 'Revenue', data: chartData.revenue },
    { name: 'Expenses', data: chartData.expenses }
  ];

  return (
    <Card className="h-100">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex align-items-center justify-content-between gap-3 mb-2">
          <h5 className="fw-bold mb-0" style={{ flex: 1, minWidth: 0 }}>
            Revenue vs Expenses
          </h5>
          <Select
            classNamePrefix="select"
            styles={FILTER_SELECT_STYLES}
            options={PERIODS}
            value={PERIODS.find((p) => p.value === period) || null}
            onChange={(opt) => setPeriod(opt.value)}
            isSearchable={false}
            menuPortalTarget={document.body}
            menuPosition="fixed"
          />
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          {monthLabels.length && !isError ? (
            <ReactApexChart
              options={options}
              series={series}
              type="line"
              height="100%"
            />
          ) : (
            <div
              className="d-flex align-items-center justify-content-center h-100"
              style={{
                fontSize: '0.85rem',
                color: isError
                  ? '#e74c3c'
                  : isDark
                    ? 'rgba(255,255,255,0.55)'
                    : '#6c757d'
              }}>
              {isError
                ? "Couldn't load this data. Try Refresh."
                : 'No data for the selected period'}
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default RevenueExpensesTrend;
