// --- third-party packages ---
import React from 'react';

// --- @assetManagement module ---
import { NEUTRAL_TONE } from '@assetManagement/Utils/assetCommon';

const StatusPill = ({ tone = NEUTRAL_TONE, children }) => (
  <span
    className="d-inline-flex align-items-center gap-1 rounded-pill fw-semibold text-nowrap"
    style={{
      padding: '0.2rem 0.65rem',
      fontSize: '0.75rem',
      lineHeight: 1.4,
      color: tone.text,
      backgroundColor: `rgba(${tone.rgb}, 0.12)`,
      border: `1px solid rgba(${tone.rgb}, 0.35)`
    }}>
    <span
      className="rounded-circle"
      style={{
        width: '0.45rem',
        height: '0.45rem',
        flexShrink: 0,
        backgroundColor: tone.text
      }}
    />
    {children || '-'}
  </span>
);

export default StatusPill;
