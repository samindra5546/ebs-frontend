// --- third-party packages ---
import Select from 'react-select';

// --- @reconciliation module ---
import { LINES_PAGE_SIZES } from '@reconciliation/Utils/bankReconLines';

// --- other modules ---
import {
  PageStatus,
  ReactPagination
} from '@accounting/components/common/DataTable/TableHelpers';

export const LINES_PAGE_SIZE_OPTIONS = LINES_PAGE_SIZES.map((value) => ({
  value,
  label: String(value)
}));

/**
 * Same picker DataTable uses for its page size: a react-select with the
 * app-wide `select` class prefix, which _form-react-select.scss themes for
 * dark mode. A native <select> was used first and its option list opened
 * light-on-light in the dark theme - the browser draws that list itself and
 * ignores the page's colours.
 */
const PAGE_SIZE_SELECT_STYLES = {
  control: (base, state) => ({
    ...base,
    boxShadow: state.isFocused ? 'none' : base.boxShadow,
    borderColor: state.isFocused ? 'var(--focus-highlight)' : base.borderColor
  }),
  menu: (base) => ({ ...base, zIndex: 9999 })
};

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
      <Select
        classNamePrefix="select"
        aria-label="Lines per page"
        isSearchable={false}
        menuPlacement="auto"
        options={LINES_PAGE_SIZE_OPTIONS}
        // The option object itself, not a look-alike: react-select opens on
        // the selected option by looking `value` up BY REFERENCE, and a copy
        // made it open on - and highlight - "10" beside the real selection.
        // The copy is only the fallback for a size that is not on the list.
        value={
          LINES_PAGE_SIZE_OPTIONS.find(
            (option) => option.value === Number(size)
          ) ?? { value: Number(size), label: String(size) }
        }
        onChange={(option) => {
          setSize(option.value);
          setPage(1);
        }}
        styles={PAGE_SIZE_SELECT_STYLES}
      />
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
