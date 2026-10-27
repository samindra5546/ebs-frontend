// --- third-party packages ---
import { useMemo, useState } from 'react';
import { MdSearch } from 'react-icons/md';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';

// --- local ---
import styles from '../HomePage.module.css';

const matches = (page, query) =>
  page.label.toLowerCase().includes(query) ||
  `${page.moduleName ?? ''}`.toLowerCase().includes(query);

// Its own component so the search box starts empty on every open: the modal
// unmounts its body while hidden.
const PickerBody = ({ pages, pinnedRoutes, onPick }) => {
  const [query, setQuery] = useState('');

  const candidates = useMemo(() => {
    const pinned = new Set(pinnedRoutes);
    const trimmed = query.trim().toLowerCase();
    return pages.filter(
      (page) => !pinned.has(page.route) && (!trimmed || matches(page, trimmed))
    );
  }, [pages, pinnedRoutes, query]);

  // Enter picks the result once the search has narrowed to exactly one - the
  // same rule as the navbar's menu search.
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && candidates.length === 1) {
      event.preventDefault();
      onPick(candidates[0].route);
    }
  };

  return (
    <>
      <div className={styles.pickerSearch}>
        <MdSearch
          size="1.1em"
          aria-hidden="true"
          className={styles.pickerSearchIcon}
        />
        <input
          type="text"
          className="form-control"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search pages"
          aria-label="Search pages"
          data-testid="quick-access-picker-search"
        />
      </div>

      {candidates.length ? (
        <ul className={styles.pickerList}>
          {candidates.map((page) => (
            <li key={page.route}>
              <button
                type="button"
                className={styles.pickerOption}
                onClick={() => onPick(page.route)}
                data-testid={`quick-access-option-${page.route}`}>
                <span>{page.label}</span>
                {page.moduleName && (
                  <span className={styles.pickerModule}>{page.moduleName}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p
          className={`${styles.empty} mt-2`}
          data-testid="quick-access-picker-empty">
          {query.trim()
            ? 'No pages match your search.'
            : 'Every page you can open is already pinned.'}
        </p>
      )}
    </>
  );
};

const QuickAccessPicker = ({ show, pages, pinnedRoutes, onPick, onClose }) => (
  <CommonModal
    show={show}
    onClose={onClose}
    title="Add to Quick access"
    showCloseButton
    closeOnEscape
    testId="quick-access-picker">
    <PickerBody pages={pages} pinnedRoutes={pinnedRoutes} onPick={onPick} />
  </CommonModal>
);

export default QuickAccessPicker;
