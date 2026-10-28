// --- @reconciliation module ---
import PossibleMatchBreakdown from '@reconciliation/components/PossibleMatchBreakdown';
import { lineLogSubtitle } from '@reconciliation/Utils/runLogs';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';

/**
 * What the backend matched a findings line against (user, 2026-10-28) -
 * opened from the line's Possible Matches count on either findings tab. The
 * line's `possibleMatchDetail`, laid out by PossibleMatchBreakdown (`table`):
 * the voucher, then its amount broken down by leg, with a total - for
 * information only. Matching itself stays on the row's Possible Match action,
 * whose modal shows the same breakdown in its left column.
 */
const BankPossibleMatchModal = ({ line, onClose }) => (
  <CommonModal
    show={true}
    size="xl"
    onClose={onClose}
    title="Possible Match"
    showCloseButton={true}
    closeOnEscape={true}
    testId="bank-possible-match-modal">
    <p className="text-muted fs-12 mb-3">{lineLogSubtitle(line)}</p>

    {line?.possibleMatchDetail ? (
      <PossibleMatchBreakdown line={line} variant="table" />
    ) : (
      <p className="m-0" data-testid="bank-possible-match-no-detail">
        The server suggested a match for this line but sent no details for it.
        Use the row&apos;s Possible Match action to see the suggested lines.
      </p>
    )}
  </CommonModal>
);

export default BankPossibleMatchModal;
