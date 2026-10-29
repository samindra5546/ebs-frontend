// --- third-party packages ---
import {
  MdBlock,
  MdEditNote,
  MdHourglassTop,
  MdLockOpen,
  MdTaskAlt
} from 'react-icons/md';

/**
 * Each bank run status's own colour and icon (user, 2026-10-15: "use
 * different colors ... like Draft, Pending Approval"), keyed on the
 * `BankReconciliationEnum/RunStatuses` CODE, so a renumbering on the backend
 * cannot recolour a status:
 *   Draft - info (being worked on), Pending Approval - warning (waiting),
 *   Completed - success, Rejected - danger, Reopened - secondary.
 * The icon is what tells them apart without colour.
 *
 * Shared by the run's status bar (details page) and the Run History list's
 * Status pill (2026-10-29), so a status looks the same on both. Moved here
 * from RunStatusBar.jsx that day.
 *
 * `darkText`: the text a SOLID fill of that colour needs. The theme's info /
 * success / danger / secondary are too light for white text on their own
 * (info #63C2DE is about 2:1), so `solidRunStatusFill` darkens them to 60%
 * under black - every one then passes 4.5:1 with white (success 5.9, info
 * 5.2, danger 6.8). Warning is the opposite: amber takes dark text as it is
 * (about 11:1). The same values in both theme variants, so one rule serves
 * both.
 */
export const RUN_STATUS_TONE = {
  Draft: { color: 'var(--info)', icon: MdEditNote },
  PendingApproval: {
    color: 'var(--warning)',
    icon: MdHourglassTop,
    darkText: true
  },
  Completed: { color: 'var(--success)', icon: MdTaskAlt },
  Rejected: { color: 'var(--danger)', icon: MdBlock },
  Reopened: { color: 'var(--secondary)', icon: MdLockOpen }
};

/** A status this file does not know yet (or the enum not arrived). */
export const FALLBACK_RUN_STATUS_TONE = {
  color: 'var(--secondary)',
  icon: null
};

export const runStatusToneOf = (code) =>
  RUN_STATUS_TONE[code] ?? FALLBACK_RUN_STATUS_TONE;

/** A solid fill in the tone's colour, with readable text (see above). */
export const solidRunStatusFill = (tone) =>
  tone.darkText
    ? { backgroundColor: tone.color, color: '#212529', fontWeight: 600 }
    : {
        backgroundColor: `color-mix(in srgb, ${tone.color} 60%, #000)`,
        color: '#ffffff',
        fontWeight: 600
      };
