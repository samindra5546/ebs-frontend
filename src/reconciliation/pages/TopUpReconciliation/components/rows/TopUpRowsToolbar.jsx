// --- third-party packages ---
import { Button } from 'react-bootstrap';
import { MdSearch } from 'react-icons/md';

// --- local ---
import { BUCKET } from '../../utils/topUpRun';

const SEARCH_ICON_STYLE = {
  left: '0.75rem',
  top: '50%',
  transform: 'translateY(-50%)'
};

const TopUpRowsToolbar = ({
  search,
  onSearch,
  bucket,
  selectedCount,
  onSuspendSelected,
  onHoldSelected,
  onClearSelection
}) => (
  <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
    <div className="position-relative flex-grow-1">
      <MdSearch
        className="position-absolute text-muted"
        size="1.2rem"
        style={SEARCH_ICON_STYLE}
        aria-hidden="true"
      />
      <input
        type="search"
        className="form-control ps-5"
        placeholder="Search by reference, agent or description..."
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        data-testid="topup-rows-search"
      />
    </div>
    {selectedCount > 0 && (
      <>
        <span className="fs-12 fw-semibold">{selectedCount} selected</span>
        {bucket === BUCKET.BANK_FINDING ? (
          <Button
            type="button"
            size="sm"
            variant="primary"
            onClick={onSuspendSelected}
            data-testid="topup-rows-bulk-suspend">
            Send to Suspense ({selectedCount})
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="warning"
            onClick={onHoldSelected}
            data-testid="topup-rows-bulk-hold">
            Send to Hold ({selectedCount})
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="outline-secondary"
          onClick={onClearSelection}>
          Clear
        </Button>
      </>
    )}
  </div>
);

export default TopUpRowsToolbar;
