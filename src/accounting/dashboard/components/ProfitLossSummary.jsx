import { ThemeContext } from '@/context/ThemeContext';
import { useProfitLoss } from '@accounting/dashboard/api/useDashboardData';
import {
  DEFAULT_PL_PERIOD,
  PL_PERIOD_OPTIONS
} from '@accounting/dashboard/utils/dashboardSummary';
import React, { useContext, useState } from 'react';
import { Card } from 'react-bootstrap';
import { IoTrendingDown, IoTrendingUp } from 'react-icons/io5';
import Select from 'react-select';
import { ListCardSkeleton } from './DashboardSkeleton';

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

const LINE_ITEMS = [
  { key: 'totalRevenue', label: 'Total Revenue' },
  { key: 'totalExpense', label: 'Total Expenses' },
  { key: 'netProfit', label: 'Net Profit', bold: true, separator: true },
  { key: 'cashBalance', label: 'Cash Balance' },
  { key: 'totalAssets', label: 'Total Assets' },
  { key: 'totalLiabilities', label: 'Total Liabilities' }
];

const formatBDT = (val) => {
  if (val == null) return '—';
  return `${val.toLocaleString('en-BD')} BDT`;
};

const TrendIcon = ({ direction }) => {
  if (direction === 'up')
    return (
      <IoTrendingUp
        style={{ color: '#2ecc71', fontSize: '1rem', flexShrink: 0 }}
      />
    );
  if (direction === 'down')
    return (
      <IoTrendingDown
        style={{ color: '#e67e22', fontSize: '1rem', flexShrink: 0 }}
      />
    );
  return null;
};

const ProfitLossSummary = () => {
  const [filter, setFilter] = useState(DEFAULT_PL_PERIOD);
  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';

  const { profitLoss, isLoading } = useProfitLoss(filter);
  const raw = profitLoss ?? {};


  if (isLoading) return <ListCardSkeleton rows={LINE_ITEMS.length} />;

  return (
    <Card className="h-100">
      <Card.Body className="d-flex flex-column">
        {/* Header */}
        <div className="mb-3">
          <h5 className="fw-bold mb-2">Profit &amp; Loss Summary</h5>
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
                          ? isDark
                            ? '#fff'
                            : '#212529'
                          : isDark
                            ? 'rgba(255,255,255,0.55)'
                            : '#6c757d'
                      }}>
                      {item.label}
                    </span>
                    <TrendIcon direction={entry?.subInfo?.direction} />
                  </div>
                  {/* Amount on its own line */}
                  <span
                    style={{
                      fontSize: item.bold ? '0.9rem' : '0.85rem',
                      fontWeight: item.bold ? 700 : 400,
                      color: item.bold
                        ? isDark
                          ? '#fff'
                          : '#212529'
                        : isDark
                          ? 'rgba(255,255,255,0.7)'
                          : '#495057',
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
