// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import {
  FiBarChart2,
  FiBox,
  FiBriefcase,
  FiClipboard,
  FiFileText,
  FiGrid,
  FiHome,
  FiSettings,
  FiShoppingCart,
  FiUsers
} from 'react-icons/fi';
import { MdClose, MdSearch } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- other modules ---
import { useMenuContext } from '@/context/MenuProvider';
import { convertToTitleCase } from '@/utilities/helperUtils';
import { slugify } from '@/utilities/testIds';

// --- local ---
import ProfileMenu from '../NavigationPanels/ProfileMenu';

// Full-screen "home menu" (Odoo's app switcher) over a dark backdrop.
//
// Data mapping (spec §4.3): MenuProvider's `moduleData` are the apps shown
// here. Picking one uses the SAME `navigate('/') + setter` pattern the old
// header/sidebar selects used, so module switching behaves identically.
// Submodule selection no longer lives in this grid — it moved to a dropdown
// in OdooNavbar.jsx's systray, to the left of the branch/currency chip.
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

// Exported so the navbar brand shows the same icon/tint as this grid's tile.
export const iconForName = (name, index) => {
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

export const colorForIndex = (index) =>
  APP_TILE_COLORS[index % APP_TILE_COLORS.length];

const AppTile = ({ label, icon: Icon, color, isActive, onClick, testId }) => (
  <button
    type="button"
    data-testid={testId}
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
  const { moduleData, selectedModuleId, setSelectedModuleId } =
    useMenuContext() ?? {};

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

  if (!show) return null;

  // Module is the only thing pickable from this grid now — submodule
  // selection moved to a dropdown in the navbar systray (OdooNavbar.jsx), to
  // the left of the branch/currency chip. Picking a module both updates
  // `selectedModuleId` (MenuProvider's cascade auto-resolves a default
  // submodule for it) and closes the overlay, since there's nothing left to
  // pick here.
  const pickModule = (id) => {
    onClose?.();
    navigate('/');
    setSelectedModuleId?.(id);
  };

  return (
    <div
      className="odoo-app-grid-overlay"
      data-testid="app-grid"
      role="dialog"
      aria-modal="true"
      aria-label="Home menu">
      <div className="odoo-app-grid-topbar">
        {/* Same ProfileMenu used in OdooNavbar.jsx's systray — identical
            icon, dropdown items and behaviour. Reuses the
            `.odoo-navbar-systray` class (not just visually similar styling)
            so it automatically inherits every existing icon-sizing rule
            scoped to that selector, instead of a second copy that could
            drift from the header's version. */}
        <ul className="odoo-navbar-systray navbar-nav">
          <ProfileMenu />
        </ul>
        <button
          type="button"
          className="odoo-icon-btn odoo-app-grid-close"
          data-testid="app-grid-close"
          onClick={onClose}
          aria-label="Close home menu"
          title="Close home menu">
          <MdClose size="1.35em" />
        </button>
      </div>

      <div className="odoo-app-grid-body">
        <div className="odoo-app-grid-picker">
          <div className="odoo-app-grid-search">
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
              placeholder="Search Modules"
              data-testid="app-grid-search"
              aria-label="Search Modules"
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
                    // Module ids are per-environment GUIDs; the name is the
                    // only key that is the same on dev and stage.
                    testId={`app-tile-${slugify(item?.name)}`}
                  />
                ))}
              </div>
            ) : (
              <p className="odoo-app-grid-empty">
                No modules match your search.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default OdooAppGrid;
