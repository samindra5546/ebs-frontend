import { formatMoney } from '@accounting/dashboard/utils/dashboardSummary';
import { Card } from 'react-bootstrap';
import { IoChevronForward } from 'react-icons/io5';
import { TiArrowSortedDown, TiArrowSortedUp } from 'react-icons/ti';

const TrendSubInfo = ({ pct, direction, compareLabel }) => {
  const isUp = direction === 'up';
  const color = isUp ? 'var(--success)' : 'var(--danger)';
  const Icon = isUp ? TiArrowSortedUp : TiArrowSortedDown;
  return (
    <div
      className="d-flex align-items-center gap-1"
      style={{ fontSize: '0.78rem' }}>
      <Icon style={{ color, fontSize: '0.95rem', flexShrink: 0 }} />
      <span style={{ color, fontWeight: 600 }}>{pct}%</span>
      {compareLabel && (
        <span style={{ color: 'var(--text-muted)' }}>{compareLabel}</span>
      )}
    </div>
  );
};

const BreakdownSubInfo = ({ rows = [] }) => (
  <div className="d-flex flex-column gap-1">
    {rows.map((row, i) => (
      <div
        key={i}
        className="d-flex justify-content-between align-items-center"
        style={{ fontSize: '0.75rem', gap: '0.5rem' }}>
        <span
          style={{
            color: 'var(--text-muted)',
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
          {row.label}
        </span>
        <span style={{ color: 'var(--text-main)', fontWeight: 500, flexShrink: 0 }}>
          {formatMoney(row.value)}
        </span>
      </div>
    ))}
  </div>
);

const FinancialMetricCard = ({
  icon,
  iconBg = 'var(--light)',
  iconColor = 'var(--text-muted)',
  label,
  value,
  subInfo,
  onClick
}) => {
  return (
    <Card
      className="h-100"
      style={{ cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}>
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
            <IoChevronForward
              style={{ color: 'var(--text-muted)', fontSize: '1rem' }}
            />
          )}
        </div>

        {/* Label + value */}
        <div>
          <div
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              marginBottom: 2
            }}>
            {label}
          </div>
          <div
            style={{
              fontSize: '1.1rem',
              fontWeight: 700,
              color: 'var(--text-main)',
              lineHeight: 1.2
            }}>
            {formatMoney(value)}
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
