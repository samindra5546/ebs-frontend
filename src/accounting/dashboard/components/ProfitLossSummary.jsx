import React, { useContext, useState } from 'react';
import { Card } from 'react-bootstrap';
import Select from 'react-select';
import { ThemeContext } from '@/context/ThemeContext';
import { IoTrendingDown, IoTrendingUp } from 'react-icons/io5';
import { useProfitLoss } from '@accounting/dashboard/api/useDashboardData';
import { ListCardSkeleton } from './DashboardSkeleton';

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

// bold: true → subtotal row (dark, bold, slightly larger)
// separator: true → draw a divider line above this row
const LINE_ITEMS = [
  { key: 'totalRevenue', label: 'Total Revenue' },
  { key: 'costOfRevenue', label: 'Cost of Revenue' },
  { key: 'grossProfit', label: 'Gross Profit', bold: true, separator: true },
  { key: 'totalExpenses', label: 'Total Expenses' },
  { key: 'operatingProfit', label: 'Operating Profit' },
  { key: 'otherIncome', label: 'Other Income' },
  { key: 'netProfit', label: 'Net Profit', bold: true, separator: true }
];

const SAMPLE = {
  month: {
    totalRevenue: { value: 1_234_567, trend: 'up' },
    costOfRevenue: { value: 456_789, trend: 'down' },
    grossProfit: { value: 777_778, trend: 'up' },
    totalExpenses: { value: 366_667, trend: 'down' },
    operatingProfit: { value: 411_111, trend: 'up' },
    otherIncome: { value: 20_000, trend: 'up' },
    netProfit: { value: 431_111, trend: 'up' }
  },
  quarter: {
    totalRevenue: { value: 3_703_701, trend: 'up' },
    costOfRevenue: { value: 1_370_367, trend: 'down' },
    grossProfit: { value: 2_333_334, trend: 'up' },
    totalExpenses: { value: 1_100_001, trend: 'down' },
    operatingProfit: { value: 1_233_333, trend: 'up' },
    otherIncome: { value: 60_000, trend: 'up' },
    netProfit: { value: 1_293_333, trend: 'up' }
  },
  year: {
    totalRevenue: { value: 14_814_804, trend: 'up' },
    costOfRevenue: { value: 5_481_468, trend: 'down' },
    grossProfit: { value: 9_333_336, trend: 'up' },
    totalExpenses: { value: 4_400_004, trend: 'down' },
    operatingProfit: { value: 4_933_332, trend: 'up' },
    otherIncome: { value: 240_000, trend: 'up' },
    netProfit: { value: 5_173_332, trend: 'up' }
  }
};

const formatBDT = (val) => {
  if (val == null) return '—';
  return `${val.toLocaleString('en-BD')} BDT`;
};

const TrendIcon = ({ trend }) =>
  trend === 'up' ? (
    <IoTrendingUp
      style={{ color: '#2ecc71', fontSize: '1rem', flexShrink: 0 }}
    />
  ) : (
    <IoTrendingDown
      style={{ color: '#e67e22', fontSize: '1rem', flexShrink: 0 }}
    />
  );

const ProfitLossSummary = () => {
  const [filter, setFilter] = useState('month');
  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';

  const { profitLoss, isLoading } = useProfitLoss(filter);
  const raw = profitLoss ?? SAMPLE[filter];

  if (isLoading && !profitLoss) return <ListCardSkeleton rows={7} />;

  return (
    <Card className="h-100">
      <Card.Body className="d-flex flex-column">
        {/* Header */}
        <div className="mb-3">
          <h5 className="fw-bold mb-2">Profit &amp; Loss Summary</h5>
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

        {/* Rows — flex:1 + justify-content:space-between fills remaining card height */}
        <div
          className="d-flex flex-column justify-content-between"
          style={{ flex: 1 }}>
          {LINE_ITEMS.map((item) => {
            const entry = raw[item.key];
            return (
              <React.Fragment key={item.key}>
                {item.separator && (
                  <hr
                    className="my-0"
                    style={{
                      borderColor: isDark ? 'rgba(255,255,255,0.15)' : '#dee2e6'
                    }}
                  />
                )}
                <div
                  className="d-flex flex-column py-1"
                  style={{
                    borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.07)' : '#f1f3f5'}`
                  }}>
                  {/* Label + trend icon */}
                  <div className="d-flex align-items-center justify-content-between">
                    <span
                      style={{
                        fontSize: item.bold ? '0.9rem' : '0.85rem',
                        fontWeight: item.bold ? 700 : 400,
                        color: item.bold
                          ? isDark ? '#fff' : '#212529'
                          : isDark ? 'rgba(255,255,255,0.55)' : '#6c757d'
                      }}>
                      {item.label}
                    </span>
                    {entry?.trend && <TrendIcon trend={entry.trend} />}
                  </div>
                  {/* Amount on its own line */}
                  <span
                    style={{
                      fontSize: item.bold ? '0.9rem' : '0.85rem',
                      fontWeight: item.bold ? 700 : 400,
                      color: item.bold
                        ? isDark ? '#fff' : '#212529'
                        : isDark ? 'rgba(255,255,255,0.7)' : '#495057',
                      textAlign: 'right'
                    }}>
                    {formatBDT(entry?.value)}
                  </span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </Card.Body>
    </Card>
  );
};

export default ProfitLossSummary;

