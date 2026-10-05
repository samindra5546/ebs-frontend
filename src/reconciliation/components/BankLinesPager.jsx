// --- other modules ---
import {
  PageStatus,
  ReactPagination
} from '@accounting/components/common/DataTable/TableHelpers';

export const LINES_PAGE_SIZE_OPTIONS = [20, 50, 100];

/**
 * Page-size picker, "Showing x - y of z" and page links - the footer of the
 * bank run's custom line lists, which do not sit in a DataTable. Uses
 * DataTable's own PageStatus / ReactPagination so it reads the same.
 *
 * Changing the size goes back to page 1: the old page number may not exist
 * at the new size.
 */
const BankLinesPager = ({
  page,
  setPage,
  size,
  setSize,
  totalRecords,
  totalPages
}) => (
  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
    <div className="d-flex align-items-center gap-2 fs-12">
      <select
        className="form-select form-select-sm w-auto"
        aria-label="Lines per page"
        value={size}
        onChange={(event) => {
          setSize(Number(event.target.value));
          setPage(1);
        }}>
        {LINES_PAGE_SIZE_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <PageStatus page={page} size={size} totalRecords={totalRecords} />
    </div>
    <ReactPagination
      currentPage={page}
      setCurrentPage={setPage}
      totalPages={totalPages}
    />
  </div>
);

export default BankLinesPager;
