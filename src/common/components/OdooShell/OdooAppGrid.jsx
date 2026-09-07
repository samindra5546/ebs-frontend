import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdClose, MdSearch } from 'react-icons/md';
import { useMenuContext } from '../../../context/MenuProvider';
import { convertToTitleCase } from '../../../utilities/helperUtils';

// Full-screen "home menu" (Odoo's app switcher) over a dark backdrop.
//
// Data mapping (spec §4.3): MenuProvider's `moduleData` + `submoduleData` are
// the apps. Picking either one uses the SAME `navigate('/') + setter` pattern
// the old header/sidebar selects used, so module switching behaves identically.

const APP_TILE_ICONS = [
  'apps',
  'account_balance',
  'inventory_2',
  'people',
  'settings',
  'insights',
  'receipt_long',
  'shopping_cart',
  'business_center',
  'assignment'
];

const iconForIndex = (index) => APP_TILE_ICONS[index % APP_TILE_ICONS.length];

const AppTile = ({ label, icon, isActive, onClick }) => (
  <button
    type="button"
    className={`odoo-app-tile${isActive ? ' odoo-app-tile--active' : ''}`}
    onClick={onClick}>
    <span className="odoo-app-tile-icon">
      <i className="material-icons">{icon}</i>
    </span>
    <span className="odoo-app-tile-label">{label}</span>
  </button>
);

const OdooAppGrid = ({ show, onClose }) => {
  const navigate = useNavigate();
  const {
    moduleData,
    submoduleData,
    selectedModuleId,
    selectedSubmoduleId,
    setSelectedModuleId,
    setSelectedSubmoduleId
  } = useMenuContext() ?? {};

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

  const matches = (name) =>
    !query || `${name ?? ''}`.toLowerCase().includes(query.toLowerCase());

  const modules = useMemo(
    () => (moduleData ?? []).filter((m) => matches(m?.name)),
    [moduleData, query]
  );
  const submodules = useMemo(
    () => (submoduleData ?? []).filter((m) => matches(m?.name)),
    [submoduleData, query]
  );

  if (!show) return null;

  const pickModule = (id) => {
    onClose?.();
    navigate('/');
    setSelectedModuleId?.(id);
  };

  const pickSubmodule = (id) => {
    onClose?.();
    navigate('/');
    setSelectedSubmoduleId?.(id);
  };

  return (
    <div
      className="odoo-app-grid-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Home menu">
      <div className="odoo-app-grid-toolbar">
        <div className="odoo-app-grid-search">
          <MdSearch size="1.2em" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search apps..."
            aria-label="Search apps"
          />
        </div>
        <button
          type="button"
          className="odoo-icon-btn odoo-app-grid-close"
          onClick={onClose}
          aria-label="Close home menu"
          title="Close home menu">
          <MdClose size="1.35em" />
        </button>
      </div>

      <div className="odoo-app-grid-body">
        <section className="odoo-app-grid-section">
          <h2 className="odoo-app-grid-heading">Modules</h2>
          {modules.length ? (
            <div className="odoo-app-grid">
              {modules.map((item, index) => (
                <AppTile
                  key={item?.id}
                  label={convertToTitleCase(item?.name)}
                  icon={iconForIndex(index)}
                  isActive={`${item?.id}` === `${selectedModuleId}`}
                  onClick={() => pickModule(item?.id)}
                />
              ))}
            </div>
          ) : (
            <p className="odoo-app-grid-empty">No modules match your search.</p>
          )}
        </section>

        <section className="odoo-app-grid-section">
          <h2 className="odoo-app-grid-heading">Submodules</h2>
          {submodules.length ? (
            <div className="odoo-app-grid">
              {submodules.map((item, index) => (
                <AppTile
                  key={item?.id}
                  label={convertToTitleCase(item?.name)}
                  icon={iconForIndex(index + 3)}
                  isActive={`${item?.id}` === `${selectedSubmoduleId}`}
                  onClick={() => pickSubmodule(item?.id)}
                />
              ))}
            </div>
          ) : (
            <p className="odoo-app-grid-empty">
              No submodules match your search.
            </p>
          )}
        </section>
      </div>
    </div>
  );
};

export default OdooAppGrid;
