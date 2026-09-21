// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { MdClose, MdSearch } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { convertHyphenatedToTitleCase } from '@/utilities/helperUtils';

// Global menu search — searches every menu the user is authorized for,
// across ALL modules/submodules at once (not just the currently selected
// one). Reuses `authorizedMenus` (UserProvider.jsx), the same flat,
// all-modules list already fetched once per session for route permission
// checks — no extra network request for this feature.
//
// Visually mirrors OdooAppGrid.jsx's own search box (`.odoo-app-grid-search`
// classes, reused as-is) since that's the exact input style this was asked
// to match, but this is a separate, standalone overlay — not a section of
// the home-menu app grid.
const menuLabel = (menu) =>
  menu?.menuName ||
  menu?.name ||
  convertHyphenatedToTitleCase(menu?.frontendRoute ?? '');

const OdooMenuSearch = ({ show, onClose }) => {
  const navigate = useNavigate();
  const { authorizedMenus } = useUserContext() ?? {};
  const [query, setQuery] = useState('');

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

  if (!show) return null;

  const goToMenu = (menu) => {
    onClose?.();
    // MenuProvider re-derives selectedModuleId/selectedSubmoduleId from the
    // new pathname on its own (the same mechanism that makes deep-linking
    // and browser-back navigation work) — no need to also call
    // setSelectedModuleId/setSelectedSubmoduleId here.
    navigate(`/${(menu?.frontendRoute ?? '').replace(/^\/+/, '')}`);
  };

  // Enter jumps straight to the result once the query has narrowed the list
  // down to exactly one match — no need to reach for the mouse. Left
  // deliberately simple (no arrow-key highlight/multi-match Enter) to match
  // what was asked for; extend to a highlighted-index model if that's ever
  // needed for 2+ results.
  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter' && results.length === 1) {
      goToMenu(results[0]);
    }
  };

  return (
    <div
      className="odoo-menu-search-overlay"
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
            placeholder="Search menus..."
            aria-label="Search menus"
          />
          <span className="odoo-menu-search-hint d-none d-md-inline">
            Press <kbd>Esc</kbd> to close
          </span>
          <button
            type="button"
            className="odoo-icon-btn odoo-menu-search-close"
            onClick={onClose}
            aria-label="Close search"
            title="Close search">
            <MdClose size="1.1em" />
          </button>
        </div>

        {query.trim() && (
          <div className="odoo-menu-search-results">
            {results.length ? (
              results.map((menu) => (
                <button
                  key={menu?.menuId ?? menu?.id ?? menu?.frontendRoute}
                  type="button"
                  className="odoo-menu-search-result"
                  onClick={() => goToMenu(menu)}>
                  {menuLabel(menu)}
                </button>
              ))
            ) : (
              <p className="odoo-menu-search-empty">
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
