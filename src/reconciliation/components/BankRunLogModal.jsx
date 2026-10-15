// --- third-party packages ---
import { Button } from 'react-bootstrap';

// --- @reconciliation module ---
import useBankRunLogs from '@reconciliation/hooks/use-bank-run-logs.hook';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';

/** The timeline's spine, and the dot on it per entry. */
const ENTRY_STYLE = {
  position: 'relative',
  borderLeft: '2px solid var(--border-color)',
  paddingLeft: '1.1rem',
  paddingBottom: '1rem',
  marginLeft: '0.4rem'
};
const DOT_STYLE = {
  position: 'absolute',
  left: '-0.45rem',
  top: '0.3rem',
  width: '0.8rem',
  height: '0.8rem',
  borderRadius: '50%',
  backgroundColor: 'var(--info)',
  border: '2px solid var(--card-bg)'
};
/** Long logs scroll inside the modal, never the page behind it. */
const LIST_STYLE = {
  maxHeight: '65vh',
  overflowY: 'auto',
  overflowX: 'hidden'
};

/**
 * A run's activity log, or one line's (user, 2026-10-15) - opened from the
 * run card's "Activity Log" (`runLineId` absent) and from the log icon on
 * every line, in every tab (`runLineId` set). Read-only: offered in every
 * run status, with no permission of its own - the page's own (View on Run
 * History, Add on Bank Reconciliation) already covers the read.
 *
 * Every entry is shown newest first: the action (named from
 * BankReconciliationEnum/Actions), when, the actor's role when the backend
 * gives one, and its `detail` (Utils/runLogs.js). In the run's log a "Line"
 * badge marks the entries about a single line. All server text renders as
 * React text nodes, never markup.
 *
 * @param subtitle what the log is of - the run's account and period, or the
 *                 line's row, date and amount
 */
const BankRunLogModal = ({ runId, runLineId, subtitle, onClose }) => {
  const { logs, loading, failed, errorMessage, retry } = useBankRunLogs({
    runId,
    runLineId
  });

  const renderBody = () => {
    if (loading) return <Loading />;
    if (failed) {
      return (
        <div className="text-danger fs-12" data-testid="bank-run-log-failed">
          {errorMessage || 'The activity log could not be loaded.'}{' '}
          <Button
            type="button"
            variant="link"
            size="sm"
            className="p-0 align-baseline"
            onClick={() => retry()}>
            Try again
          </Button>
        </div>
      );
    }
    if (!logs.length) {
      return (
        <p className="text-muted m-0" data-testid="bank-run-log-empty">
          {runLineId
            ? 'No activity recorded for this line yet.'
            : 'No activity recorded for this run yet.'}
        </p>
      );
    }

    return (
      <ol
        className="list-unstyled m-0 pe-2"
        style={LIST_STYLE}
        data-testid="bank-run-log-list">
        {logs.map((entry) => (
          <li
            key={entry.key}
            style={ENTRY_STYLE}
            data-testid="bank-run-log-entry">
            <span style={DOT_STYLE} aria-hidden="true" />
            <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2">
              <span className="fw-bold">
                {entry.what}
                {/* In the run's log, which entries are about one line. */}
                {!runLineId && entry.isLineEntry && (
                  <span className="badge bg-secondary text-white fw-normal ms-2">
                    Line
                  </span>
                )}
              </span>
              {entry.whenText && (
                <span className="text-muted fs-12 text-nowrap">
                  {entry.whenText}
                </span>
              )}
            </div>
            {/* The role only - the entry carries the actor's id, not a name. */}
            {entry.who && (
              <div className="text-muted fs-12">by {entry.who}</div>
            )}
            {entry.message && (
              <div className="fs-12 mt-1 text-break">{entry.message}</div>
            )}
          </li>
        ))}
      </ol>
    );
  };

  return (
    <CommonModal
      show={true}
      size="lg"
      onClose={onClose}
      title={runLineId ? 'Line Activity Log' : 'Run Activity Log'}
      showCloseButton={true}
      closeOnEscape={true}
      testId="bank-run-log-modal">
      {subtitle && <p className="text-muted fs-12 mb-3">{subtitle}</p>}
      {renderBody()}
    </CommonModal>
  );
};

export default BankRunLogModal;
