// --- third-party packages ---
import { useEffect, useId, useMemo, useRef, useState } from 'react';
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
  // -1 = nothing highlighted (fresh query, no arrow press yet).
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const optionRefs = useRef([]);
  const listId = useId();

  const candidates = useMemo(() => {
    const pinned = new Set(pinnedRoutes);
    const trimmed = query.trim().toLowerCase();
    return pages.filter(
      (page) => !pinned.has(page.route) && (!trimmed || matches(page, trimmed))
    );
  }, [pages, pinnedRoutes, query]);

  useEffect(() => {
    optionRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex]);

  // Same keys as the navbar's menu search (OdooMenuSearch.jsx): ArrowDown /
  // ArrowUp move a wrapping highlight, Enter picks the highlighted page, or
  // the only one left when nothing is highlighted yet.
  const handleKeyDown = (event) => {
    if (!candidates.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        prev >= candidates.length - 1 ? 0 : prev + 1
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        prev <= 0 ? candidates.length - 1 : prev - 1
      );
    } else if (event.key === 'Enter') {
      const target =
        highlightedIndex >= 0
          ? candidates[highlightedIndex]
          : candidates.length === 1
            ? candidates[0]
            : null;
      if (target) {
        event.preventDefault();
        onPick(target.route);
      }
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
          onChange={(event) => {
            setQuery(event.target.value);
            // Reset in the same update: a new list could leave the old index
            // past its end or on a different page.
            setHighlightedIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search pages"
          aria-label="Search pages"
          role="combobox"
          aria-expanded={candidates.length > 0}
          aria-controls={listId}
          aria-activedescendant={
            highlightedIndex >= 0
              ? `${listId}-option-${highlightedIndex}`
              : undefined
          }
          data-testid="quick-access-picker-search"
        />
      </div>

      {candidates.length ? (
        <ul className={styles.pickerList} id={listId} role="listbox">
          {candidates.map((page, index) => (
            <li key={page.route} role="none">
              <button
                type="button"
                ref={(el) => (optionRefs.current[index] = el)}
                id={`${listId}-option-${index}`}
                role="option"
                aria-selected={index === highlightedIndex}
                className={`${styles.pickerOption}${
                  index === highlightedIndex
                    ? ` ${styles.pickerOptionActive}`
                    : ''
                }`}
                // mousemove, not mouseenter: an arrow key scrolls the list
                // under a resting cursor, and the mouseenter that causes
                // would pull the highlight back to wherever the cursor is.
                onMouseMove={() => setHighlightedIndex(index)}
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
