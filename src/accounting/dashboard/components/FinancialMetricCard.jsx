import React, { useContext } from 'react';
import { Card } from 'react-bootstrap';
import { ThemeContext } from '@/context/ThemeContext';
import { IoChevronForward } from 'react-icons/io5';
import { TiArrowSortedDown, TiArrowSortedUp } from 'react-icons/ti';

/**
 * Reusable financial metric card.
 *
 * Props:
 *   icon        ReactNode   — icon element to render inside the circle
 *   iconBg      string      — background color of the icon circle  (e.g. '#e8f5e9')
 *   iconColor   string      — icon fill/stroke color               (e.g. '#2ecc71')
 *   label       string      — card title
 *   value       number      — main amount in BDT
 *   subInfo     object      — one of two shapes:
 *     { type: 'trend',     pct: 12.5, direction: 'up'|'down', compareLabel: 'vs Mar 2024' }
 *     { type: 'breakdown', rows: [{ label: string, value: number }, ...] }
 *   onClick     function    — optional; wires the chevron arrow
 */

const formatBDT = (val) => {
  if (val == null) return '—';
  return `${val.toLocaleString('en-BD')} BDT`;
};

const TrendSubInfo = ({ pct, direction, compareLabel }) => {
  const isUp = direction === 'up';
  const color = isUp ? '#2ecc71' : '#e74c3c';
  const Icon = isUp ? TiArrowSortedUp : TiArrowSortedDown;
  return (
    <div className="d-flex align-items-center gap-1" style={{ fontSize: '0.78rem' }}>
      <Icon style={{ color, fontSize: '0.95rem', flexShrink: 0 }} />
      <span style={{ color, fontWeight: 600 }}>{pct}%</span>
      {compareLabel && (
        <span style={{ color: '#adb5bd' }}>{compareLabel}</span>
      )}
    </div>
  );
};

const BreakdownSubInfo = ({ rows = [] }) => (
  <div className="d-flex flex-column gap-1">
    {rows.map((row, i) => (
      <div key={i} className="d-flex justify-content-between align-items-center" style={{ fontSize: '0.75rem', gap: '0.5rem' }}>
        <span style={{ color: '#6c757d', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.label}</span>
        <span style={{ color: '#495057', fontWeight: 500, flexShrink: 0 }}>{formatBDT(row.value)}</span>
      </div>
    ))}
  </div>
);

const FinancialMetricCard = ({
  icon,
  iconBg = '#f0f0f0',
  iconColor = '#6c757d',
  label,
  value,
  subInfo,
  onClick
}) => {
  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';
  return (
  <Card className="h-100" style={{ cursor: onClick ? 'pointer' : 'default' }} onClick={onClick}>
    <Card.Body className="p-3 d-flex flex-column gap-2">
      {/* Top row: icon circle + chevron */}
      <div className="d-flex align-items-center justify-content-between">
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: '50%',
            backgroundColor: iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.2rem',
            color: iconColor,
            flexShrink: 0
          }}>
          {icon}
        </div>
        {onClick && (
          <IoChevronForward style={{ color: '#ced4da', fontSize: '1rem' }} />
        )}
      </div>

      {/* Label + value */}
      <div>
        <div style={{ fontSize: '0.78rem', color: isDark ? 'rgba(255,255,255,0.55)' : '#6c757d', marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: isDark ? '#fff' : '#212529', lineHeight: 1.2 }}>
          {formatBDT(value)}
        </div>
      </div>

      {/* Sub-info */}
      {/* pct == null → API sent no comparison; render nothing rather than "undefined%" */}
      {subInfo?.type === 'trend' && subInfo.pct != null && (
        <TrendSubInfo
          pct={subInfo.pct}
          direction={subInfo.direction}
          compareLabel={subInfo.compareLabel}
        />
      )}
      {subInfo?.type === 'breakdown' && (
        <BreakdownSubInfo rows={subInfo.rows} />
      )}
    </Card.Body>
  </Card>
  );
};

export default FinancialMetricCard;
