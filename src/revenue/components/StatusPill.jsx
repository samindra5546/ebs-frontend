/**
 * Status chip: tinted pill, matching border and a leading dot.
 *
 * Same look as the asset module's `StatusPill`
 * (assetManagement/pages/AssetMaintenance/AssetMaintenance.config.jsx) and the
 * same tone colours, so a status reads the same on both screens. It is copied
 * here rather than imported so revenue does not depend on the asset module.
 */
const NEUTRAL_TONE = { rgb: '130, 134, 144', text: '#828690' };

// Keyed by the status text the API returns, compared case-insensitively.
// Only statuses seen in real responses are mapped; anything else renders
// neutral rather than guessing a colour for it.
const IMPORT_STATUS_TONE = {
  uploaded: { rgb: '47, 125, 225', text: '#2f7de1' },
  processed: { rgb: '31, 157, 99', text: '#1f9d63' },
  'data uploaded': { rgb: '31, 157, 99', text: '#1f9d63' },
  'data upload failed': { rgb: '220, 53, 69', text: '#dc3545' },
  // Transaction log status ("Success").
  success: { rgb: '31, 157, 99', text: '#1f9d63' }
};

export const importStatusTone = (status) =>
  IMPORT_STATUS_TONE[String(status ?? '').toLowerCase()] ?? NEUTRAL_TONE;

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
