// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdHistory } from 'react-icons/md';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';

// --- local ---
import useTopUpEnum from '../hooks/use-top-up-enum.hook';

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

const TopUpLogModal = ({ runId, subtitle, onClose }) => {
  const { data, isFetching, isError, error, refetch } = useGET(
    `${API.TOPUP_RUN_LOGS}/${runId}`,
    null,
    Boolean(runId)
  );
  const { names: actionNames } = useTopUpEnum('LogActions');

  const logs = useMemo(() => {
    const entries = [data?.data, data?.data?.data].find(Array.isArray) ?? [];
    return entries
      .map((entry, index) => ({
        key: entry?.id ?? index,
        time: Date.parse(entry?.date) || 0,
        when: formatDateWithTime12H(entry?.date) || '',
        what:
          actionNames.get(String(entry?.action)) ??
          (entry?.action != null ? `Action ${entry.action}` : 'Activity'),
        who: entry?.userName ?? '',
        message: entry?.detail ?? ''
      }))
      .sort((a, b) => b.time - a.time);
  }, [data, actionNames]);

  const renderBody = () => {
    if (isFetching && !data) return <Loading />;
    if (isError && !data)
      return (
        <div className="text-danger fs-12">
          {error?.message || 'The activity log could not be loaded.'}{' '}
          <Button
            type="button"
            variant="link"
            size="sm"
            className="p-0 align-baseline"
            onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      );
    if (!logs.length)
      return <p className="text-muted m-0">No activity recorded yet.</p>;
    return (
      <ol
        className="list-unstyled m-0 pe-2"
        style={{ maxHeight: '65vh', overflowY: 'auto', overflowX: 'hidden' }}>
        {logs.map((entry) => (
          <li key={entry.key} style={ENTRY_STYLE}>
            <span style={DOT_STYLE} aria-hidden="true" />
            <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2">
              <span className="fw-bold">{entry.what}</span>
              {entry.when && (
                <span className="text-muted fs-12 text-nowrap">
                  {entry.when}
                </span>
              )}
            </div>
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
      title="Activity Log"
      showCloseButton={true}
      closeOnEscape={true}>
      {subtitle && <p className="text-muted fs-12 mb-3">{subtitle}</p>}
      {renderBody()}
    </CommonModal>
  );
};

const TopUpLogButton = ({ runId, subtitle }) => {
  const [isOpen, setIsOpen] = useState(false);
  if (!runId) return null;
  return (
    <>
      <Button
        type="button"
        variant="outline-primary"
        size="sm"
        onClick={() => setIsOpen(true)}>
        <MdHistory className="me-1" size="1.1em" aria-hidden="true" />
        Activity Log
      </Button>
      {isOpen && (
        <TopUpLogModal
          runId={runId}
          subtitle={subtitle}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default TopUpLogButton;
