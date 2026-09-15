import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdClose, MdSearch } from 'react-icons/md';
import {
  FiGrid,
  FiHome,
  FiBox,
  FiUsers,
  FiSettings,
  FiBarChart2,
  FiFileText,
  FiShoppingCart,
  FiBriefcase,
  FiClipboard
} from 'react-icons/fi';
import { useMenuContext } from '../../../context/MenuProvider';
import { convertToTitleCase } from '../../../utilities/helperUtils';

// Full-screen "home menu" (Odoo's app switcher) over a dark backdrop.
//
// Data mapping (spec §4.3): MenuProvider's `moduleData` + `submoduleData` are
// the apps. Picking either one uses the SAME `navigate('/') + setter` pattern
// the old header/sidebar selects used, so module switching behaves identically.
//
// Icons use the Feather set (react-icons/fi) — plain 24x24 stroke outlines
// (fill:none, stroke:currentColor, strokeWidth:2, round caps/joins), matching
// the reference mockup's hand-authored SVG icons exactly instead of the
// filled Material Design glyphs used previously.
const APP_TILE_ICONS = [
  FiGrid,
  FiHome,
  FiBox,
  FiUsers,
  FiSettings,
  FiBarChart2,
  FiFileText,
  FiShoppingCart,
  FiBriefcase,
  FiClipboard
];

// Name -> icon lookup so a module's icon is tied to what it actually is,
// falling back to the old index-cycling for anything unmatched.
const NAME_ICON_RULES = [
  [/account/i, FiGrid],
  [/admin/i, FiHome],
  [/asset/i, FiBox],
  [/requisition|approval/i, FiUsers],
  [/people|hr|employee/i, FiUsers],
  [/setting|config/i, FiSettings],
  [/report|insight|analytic/i, FiBarChart2],
  [/invoice|receipt|voucher/i, FiFileText],
  [/purchase|cart|order/i, FiShoppingCart]
];

const iconForIndex = (index) => APP_TILE_ICONS[index % APP_TILE_ICONS.length];

const iconForName = (name, index) => {
  const match = NAME_ICON_RULES.find(([pattern]) => pattern.test(name ?? ''));
  return match ? match[1] : iconForIndex(index);
};

// Cycled per tile so each module/submodule gets a visually distinct tinted
// icon tile, matching `.odoo-app-tile-icon--<token>` in _odoo-navbar.scss.
const APP_TILE_COLORS = [
  'tile-tint-purple',
  'tile-tint-orange',
  'tile-tint-green',
  'tile-tint-blue',
  'tile-tint-red'
];

const colorForIndex = (index) => APP_TILE_COLORS[index % APP_TILE_COLORS.length];

const AppTile = ({ label, icon: Icon, color, isActive, onClick }) => (
  <button
    type="button"
    className={`odoo-app-tile${isActive ? ' odoo-app-tile--active' : ''}`}
    onClick={onClick}>
    <span className={`odoo-app-tile-icon odoo-app-tile-icon--${color}`}>
      <Icon aria-hidden="true" />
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

  // Picking a module does NOT close the overlay — it just updates
  // `selectedModuleId`, which (via MenuProvider's own cascade) refetches
  // `submoduleData` for that module so the Submodules section below updates
  // in place. The overlay only closes once a submodule is picked.
  const pickModule = (id) => {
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
      <button
        type="button"
        className="odoo-icon-btn odoo-app-grid-close"
        onClick={onClose}
        aria-label="Close home menu"
        title="Close home menu">
        <MdClose size="1.35em" />
      </button>

      <div className="odoo-app-grid-body">
        <div className="odoo-app-grid-picker">
          <div className="odoo-app-grid-search">
            <MdSearch size="1.1em" aria-hidden="true" className="odoo-app-grid-search-icon" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search apps..."
              aria-label="Search apps"
            />
          </div>

          <section className="odoo-app-grid-section">
            <h2 className="odoo-app-grid-heading">Modules</h2>
            {modules.length ? (
              <div className="odoo-app-grid">
                {modules.map((item, index) => (
                  <AppTile
                    key={item?.id}
                    label={convertToTitleCase(item?.name)}
                    icon={iconForName(item?.name, index)}
                    color={colorForIndex(index)}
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
                    icon={iconForName(item?.name, index + 3)}
                    color={colorForIndex(index + 3)}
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
    </div>
  );
};

export default OdooAppGrid;
