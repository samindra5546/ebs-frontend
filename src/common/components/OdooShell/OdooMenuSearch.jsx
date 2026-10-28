// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { MdClose, MdSearch } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { convertHyphenatedToTitleCase } from '@/utilities/helperUtils';

export const MENU_SEARCH_SHORTCUT_LABEL = /mac|iphone|ipad|ipod/i.test(
  typeof navigator === 'undefined' ? '' : navigator.platform
)
  ? '⌘K'
  : 'Ctrl+K';

export const isMenuSearchShortcut = (event) =>
  (event.ctrlKey || event.metaKey) &&
  !event.altKey &&
  !event.shiftKey &&
  event.key?.toLowerCase() === 'k';

// Also names pages on the landing page (Quick access / Recently visited), so
// a page reads the same there as in this search.
export const menuLabel = (menu) =>
  menu?.menuName ||
  menu?.name ||
  convertHyphenatedToTitleCase(menu?.frontendRoute ?? '');

const OdooMenuSearch = ({ show, onClose }) => {
  const navigate = useNavigate();
  const { authorizedMenus } = useUserContext() ?? {};
  const [query, setQuery] = useState('');
  // -1 = nothing highlighted (fresh query, no arrow press yet).
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const resultRefs = useRef([]);

  useEffect(() => {
    if (!show) setQuery('');
  }, [show]);

  useEffect(() => {
    if (!show) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [show, onClose]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return (authorizedMenus ?? [])
      .filter((menu) => !!menu?.frontendRoute)
      .filter((menu) => menuLabel(menu).toLowerCase().includes(trimmed))
      .slice(0, 50);
  }, [authorizedMenus, query]);

  // Reset the highlight whenever the result set itself changes (new
  // keystroke) — an index left over from a longer list could otherwise point
  // past the end of a shorter one, or silently keep last query's selection.
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [results]);

  useEffect(() => {
    resultRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex]);

  if (!show) return null;

  const goToMenu = (menu) => {
    onClose?.();
    // MenuProvider re-derives selectedModuleId/selectedSubmoduleId from the
    // new pathname on its own (the same mechanism that makes deep-linking
    // and browser-back navigation work) — no need to also call
    // setSelectedModuleId/setSelectedSubmoduleId here.
    navigate(`/${(menu?.frontendRoute ?? '').replace(/^\/+/, '')}`);
  };

  // ArrowDown/ArrowUp move a wrapping highlight through the results (same
  // combobox convention as the shared AutoComplete field — see
  // .claude/memory/voucher-keyboard-navigation.md); Enter goes to whichever
  // result is highlighted, falling back to the sole result when the list has
  // narrowed to exactly one but the user hasn't pressed an arrow key yet.
  const handleInputKeyDown = (event) => {
    if (!results.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        prev >= results.length - 1 ? 0 : prev + 1
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        prev <= 0 ? results.length - 1 : prev - 1
      );
    } else if (event.key === 'Enter') {
      const target =
        highlightedIndex >= 0
          ? results[highlightedIndex]
          : results.length === 1
            ? results[0]
            : null;
      if (target) goToMenu(target);
    }
  };

  return (
    <div
      className="odoo-menu-search-overlay"
      data-testid="menu-search"
      role="dialog"
      aria-modal="true"
      aria-label="Search menus"
      onMouseDown={onClose}>
      <div
        className="odoo-menu-search-panel"
        onMouseDown={(event) => event.stopPropagation()}>
        <div className="odoo-app-grid-search odoo-menu-search-input-row">
          <MdSearch
            size="1.1em"
            aria-hidden="true"
            className="odoo-app-grid-search-icon"
          />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={`Search menus... (${MENU_SEARCH_SHORTCUT_LABEL})`}
            data-testid="menu-search-input"
            aria-label="Search menus"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="odoo-menu-search-listbox"
            aria-activedescendant={
              highlightedIndex >= 0
                ? `odoo-menu-search-option-${highlightedIndex}`
                : undefined
            }
          />
          <span className="odoo-menu-search-hint d-none d-md-inline">
            Press <kbd>Esc</kbd> to close
          </span>
          <button
            type="button"
            className="odoo-icon-btn odoo-menu-search-close"
            data-testid="menu-search-close"
            onClick={onClose}
            aria-label="Close search"
            title="Close search">
            <MdClose size="1.1em" />
          </button>
        </div>

        {query.trim() && (
          <div
            className="odoo-menu-search-results"
            id="odoo-menu-search-listbox"
            role="listbox">
            {results.length ? (
              results.map((menu, index) => (
                <button
                  key={menu?.menuId ?? menu?.id ?? menu?.frontendRoute}
                  ref={(el) => (resultRefs.current[index] = el)}
                  id={`odoo-menu-search-option-${index}`}
                  role="option"
                  data-testid="menu-search-result"
                  aria-selected={index === highlightedIndex}
                  type="button"
                  className={`odoo-menu-search-result${
                    index === highlightedIndex
                      ? ' odoo-menu-search-result--active'
                      : ''
                  }`}
                  // mousemove, not mouseenter: an arrow key scrolls the
                  // results under a resting cursor, and the mouseenter that
                  // causes would pull the highlight back to the cursor.
                  onMouseMove={() => setHighlightedIndex(index)}
                  onClick={() => goToMenu(menu)}>
                  {menuLabel(menu)}
                </button>
              ))
            ) : (
              <p
                className="odoo-menu-search-empty"
                data-testid="menu-search-empty">
                No menus match your search.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OdooMenuSearch;
