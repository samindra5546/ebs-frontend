import React, { useContext, useEffect, useMemo, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { Card } from 'react-bootstrap';
import Select from 'react-select';
import { ThemeContext } from '@/context/ThemeContext';
import { useRevenueExpensesTrend } from '@accounting/dashboard/api/useDashboardData';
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

// Month names ordered for Bangladeshi financial year (Jul–Jun)
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Build month labels going back `count` months from today (inclusive)
const buildMonthLabels = (count) => {
  const now = new Date();
  const labels = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(`${MONTH_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`);
  }
  return labels;
};

// Sample data keyed by period — replace revenue/expenses arrays with API values
const SAMPLE = {
  3: {
    revenue: [4_200_000, 3_850_000, 4_550_000],
    expenses: [3_100_000, 2_950_000, 3_300_000]
  },
  6: {
    revenue: [3_500_000, 3_800_000, 4_100_000, 4_200_000, 3_850_000, 4_550_000],
    expenses: [2_700_000, 2_900_000, 3_000_000, 3_100_000, 2_950_000, 3_300_000]
  },
  12: {
    revenue: [3_200_000, 3_400_000, 3_600_000, 3_900_000, 3_500_000, 3_800_000, 4_100_000, 4_200_000, 3_850_000, 4_550_000, 4_800_000, 4_300_000],
    expenses: [2_500_000, 2_600_000, 2_700_000, 2_900_000, 2_700_000, 2_900_000, 3_000_000, 3_100_000, 2_950_000, 3_300_000, 3_500_000, 3_200_000]
  }
};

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
  // Revenue line color: greenish in dark mode, primary brand color in light mode.
  // isDark in deps so this re-fires every time the theme toggles.
  const [primaryColor, setPrimaryColor] = useState('#5956E9');

  const { trend, isLoading } = useRevenueExpensesTrend(period);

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

  const monthLabels = useMemo(() => buildMonthLabels(period), [period]);
  const chartData = trend ?? SAMPLE[period];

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
        curve: 'straight',
      },
      colors: [primaryColor, '#e74c3c'],
      markers: {
        size: 4,
        hover: { sizeOffset: 2 }
      },
      xaxis: {
        categories: monthLabels,
        axisBorder: { show: true, color: isDark ? 'rgba(255,255,255,0.15)' : '#dee2e6' },
        axisTicks: { show: true, color: isDark ? 'rgba(255,255,255,0.15)' : '#dee2e6' },
        labels: { style: { fontSize: '12px', colors: labelColor } }
      },
      yaxis: {
        labels: {
          formatter: formatAmount,
          style: { fontSize: '12px', colors: labelColor }
        },
        axisBorder: { show: true, color: isDark ? 'rgba(255,255,255,0.15)' : '#dee2e6' },
        min: 0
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
          formatter: (val) => `৳ ${val?.toLocaleString('en-BD')}`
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

  if (isLoading && !trend) return <ChartCardSkeleton />;

  const series = [
    { name: 'Revenue', data: chartData.revenue },
    { name: 'Expenses', data: chartData.expenses }
  ];

  return (
    <Card className="h-100">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex align-items-center justify-content-between gap-3 mb-2">
          <h5 className="fw-bold mb-0" style={{ flex: 1, minWidth: 0 }}>Revenue vs Expenses</h5>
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
        {/* flex: 1 + minHeight: 0 lets ApexCharts fill remaining card height */}
        <div style={{ flex: 1, minHeight: 0 }}>
          <ReactApexChart
            options={options}
            series={series}
            type="line"
            height="100%"
          />
        </div>
      </Card.Body>
    </Card>
  );
};

export default RevenueExpensesTrend;
