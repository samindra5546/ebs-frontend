// --- third-party packages ---
import { Fragment } from 'react';

// --- @reconciliation module ---
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';

const TONE_STYLE = {
  agree: {
    border: '1px solid var(--success)',
    backgroundColor: 'color-mix(in srgb, var(--success) 15%, var(--card-bg))'
  },
  differ: {
    border: '1px solid var(--danger)',
    backgroundColor: 'color-mix(in srgb, var(--danger) 15%, var(--card-bg))'
  },
  neutral: {
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--table-row-muted-bg)'
  }
};

const CHIP_STYLE = {
  display: 'inline-block',
  padding: '0.05rem 0.5rem',
  borderRadius: '1rem',
  fontWeight: 600,
  color: 'var(--text-main)',
  whiteSpace: 'nowrap'
};

const LEG_STYLE = {
  display: 'inline-block',
  padding: '0.05rem 0.5rem',
  borderRadius: '0.25rem',
  border: '1px solid var(--border-color)',
  backgroundColor: 'var(--card-bg)',
  color: 'var(--text-main)'
};

const TopUpRuleNote = ({ rule }) => {
  if (!rule) return null;

  return (
    <div
      className="rounded py-2 px-3 fs-12 mb-3"
      style={noteStyle('info')}
      data-testid="topup-bucket-rule">
      <div className="d-flex flex-wrap align-items-center gap-2">
        <span className="fw-bold">How lines get here:</span>
        {rule.terms.map((term, index) => (
          <Fragment key={term.label}>
            {index > 0 && <span className="text-muted fw-bold">+</span>}
            <span style={{ ...CHIP_STYLE, ...TONE_STYLE[term.tone] }}>
              {term.label}
            </span>
          </Fragment>
        ))}
      </div>
      <div className="mt-1">&rarr; {rule.meaning}</div>
      {rule.voucher && (
        <div className="d-flex flex-wrap align-items-center gap-2 mt-1">
          <span className="fw-bold">Voucher on Process:</span>
          {rule.voucher.map((leg) => (
            <span key={leg.side} style={LEG_STYLE}>
              <span className="fw-bold">{leg.side}</span> {leg.account}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default TopUpRuleNote;
