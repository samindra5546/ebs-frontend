// --- third-party packages ---
import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { IoMdArrowRoundBack } from 'react-icons/io';
import {
  MdChevronLeft,
  MdChevronRight,
  MdClose,
  MdSearch,
  MdSettings
} from 'react-icons/md';

// --- other modules ---
import { actionTestKey, slugify } from '@/utilities/testIds';

// ============================================================
// OdooControlPanel
// ============================================================
// The single control-panel component for the redesign. `AccPageTitle` and
// `PageTitle` are both re-implemented on top of this (keeping their exact
// public props), so all of their call sites keep compiling untouched.
//
// Row order is fixed by the design rules (skill §"Application Shell"):
//   primary action → breadcrumb → Actions cog → centered search → pager
//   → view switcher
//
// Every part is optional: pass only what a page has. A page that passes just
// `breadcrumb` gets exactly the old page-title behaviour, restyled.
// ============================================================

// Exported so other shared components (e.g. CommonCardHeader) can host the
// same Actions menu without duplicating it.
export const ActionsCog = ({ actions }) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const visibleActions = actions?.filter(
    (action) => action && action.isShow !== false
  );

  if (!visibleActions?.length) return null;

  // A single visible action needs no "which one?" affordance - skip the
  // dropdown entirely and run it directly off its own icon. Falls back to
  // the gear + dropdown once a 2nd action appears.
  if (visibleActions.length === 1) {
    const [only] = visibleActions;
    return (
      <div className="odoo-cp-actions">
        <button
          type="button"
          className="odoo-icon-btn"
          // Same id as the menu item this replaces, so a spec doesn't care
          // whether the cog collapsed into a single button.
          data-testid={`actions-item-${actionTestKey(only, 0)}`}
          aria-label={only?.label ?? 'Action'}
          title={only?.label ?? 'Action'}
          disabled={only?.disabled}
          onClick={() => only?.onClick?.()}>
          {only?.icon ?? <MdSettings size="1.15em" />}
        </button>
      </div>
    );
  }

  return (
    <div className="odoo-cp-actions" ref={wrapperRef}>
      <button
        type="button"
        className="odoo-icon-btn"
        data-testid="actions-toggle"
        aria-label="Actions"
        aria-haspopup="menu"
        aria-expanded={open}
        title="Actions"
        onClick={() => setOpen((prev) => !prev)}>
        <MdSettings size="1.15em" />
      </button>
      {open && (
        <ul className="odoo-dropdown-menu" role="menu">
          {visibleActions.map((action, index) => (
            <li key={action?.key ?? action?.label ?? index} role="none">
              <button
                type="button"
                role="menuitem"
                data-testid={`actions-item-${actionTestKey(action, index)}`}
                disabled={action?.disabled}
                className={`odoo-dropdown-item${
                  action?.variant === 'danger'
                    ? ' odoo-dropdown-item--danger'
                    : ''
                }`}
                onClick={() => {
                  setOpen(false);
                  action?.onClick?.();
                }}>
                {action?.icon && (
                  <span className="odoo-dropdown-icon">{action.icon}</span>
                )}
                <span className="odoo-dropdown-label">{action?.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const SearchBox = ({ search }) => {
  if (!search) return null;
  const {
    value = '',
    onChange,
    placeholder = 'Search...',
    facets = [],
    onOpenPanel,
    isPanelOpen = false
  } = search;

  return (
    <div className="odoo-cp-search">
      <div className="odoo-cp-search-box">
        <MdSearch
          className="odoo-cp-search-icon"
          size="1.1em"
          aria-hidden="true"
        />
        {facets.filter(Boolean).map((facet, index) => (
          <span
            className="odoo-facet"
            data-testid="cp-facet"
            key={facet?.key ?? facet?.label ?? index}>
            <span className="odoo-facet-label">{facet?.label}</span>
            {facet?.onRemove && (
              <button
                type="button"
                className="odoo-facet-remove"
                data-testid="cp-facet-remove"
                onClick={facet.onRemove}
                aria-label={`Remove filter ${facet?.label ?? ''}`}
                title="Remove filter">
                <MdClose size="0.9em" />
              </button>
            )}
          </span>
        ))}
        <input
          type="text"
          className="odoo-cp-search-input"
          data-testid="cp-search"
          value={value}
          placeholder={placeholder}
          aria-label="Search"
          onChange={(event) => onChange?.(event.target.value)}
        />
        {onOpenPanel && (
          <button
            type="button"
            className="odoo-cp-search-toggle"
            data-testid="cp-search-toggle"
            onClick={onOpenPanel}
            aria-label="Toggle search panel"
            aria-expanded={isPanelOpen}
            title="Filters / Group By / Favorites">
            <MdChevronRight
              size="1.1em"
              style={{
                transform: isPanelOpen ? 'rotate(-90deg)' : 'rotate(90deg)',
                transition: 'transform 0.15s ease-in-out'
              }}
            />
          </button>
        )}
      </div>
    </div>
  );
};

const Pager = ({ pager }) => {
  if (!pager) return null;
  const { label, onPrev, onNext, hasPrev = true, hasNext = true } = pager;
  return (
    <div className="odoo-cp-pager" data-testid="cp-pager">
      <span className="odoo-cp-pager-label" data-testid="cp-pager-label">
        {label}
      </span>
      <button
        type="button"
        className="odoo-icon-btn"
        data-testid="cp-pager-prev"
        onClick={onPrev}
        disabled={!hasPrev}
        aria-label="Previous page"
        title="Previous page">
        <MdChevronLeft size="1.15em" />
      </button>
      <button
        type="button"
        className="odoo-icon-btn"
        data-testid="cp-pager-next"
        onClick={onNext}
        disabled={!hasNext}
        aria-label="Next page"
        title="Next page">
        <MdChevronRight size="1.15em" />
      </button>
    </div>
  );
};

const ViewSwitcher = ({ views }) => {
  if (!views?.length) return null;
  return (
    <div className="odoo-cp-views" role="group" aria-label="View switcher">
      {views.filter(Boolean).map((view, index) => (
        <button
          key={view?.key ?? index}
          type="button"
          className={`odoo-icon-btn${view?.isActive ? ' odoo-icon-btn--active' : ''}`}
          data-testid={`cp-view-${slugify(view?.key ?? view?.label) || index}`}
          onClick={view?.onClick}
          aria-label={view?.label}
          aria-pressed={!!view?.isActive}
          title={view?.label}>
          {view?.icon}
        </button>
      ))}
    </div>
  );
};

const OdooControlPanel = ({
  documentTitle,
  breadcrumb = [],
  onBack,
  primaryAction,
  actions = [],
  search,
  pager,
  views = [],
  className = '',
  children
}) => {
  const crumbs = (breadcrumb ?? []).filter(
    (crumb) => crumb && (crumb.label ?? '') !== ''
  );

  return (
    <>
      {documentTitle && (
        <Helmet>
          <title>{documentTitle}</title>
        </Helmet>
      )}
      <div
        className={`odoo-control-panel ${className}`.trim()}
        data-testid="control-panel">
        <div className="odoo-cp-row">
          <div className="odoo-cp-start">
            {onBack && (
              <button
                type="button"
                className="odoo-icon-btn"
                data-testid="cp-back"
                onClick={onBack}
                aria-label="Go back"
                title="Go back">
                <IoMdArrowRoundBack size="1.1em" />
              </button>
            )}

            {primaryAction && (
              <button
                type="button"
                className="btn btn-primary odoo-btn"
                data-testid="cp-primary-action"
                onClick={primaryAction?.onClick}
                disabled={primaryAction?.disabled}>
                {primaryAction?.icon}
                {primaryAction?.label && (
                  <span className={primaryAction?.icon ? 'ms-1' : ''}>
                    {primaryAction.label}
                  </span>
                )}
              </button>
            )}

            {!!crumbs.length && (
              <nav
                aria-label="Breadcrumb"
                className="odoo-breadcrumb-nav"
                data-testid="cp-breadcrumb">
                <ol className="odoo-breadcrumb">
                  {crumbs.map((crumb, index) => {
                    const isLast = index === crumbs.length - 1;
                    return (
                      <li
                        key={`${crumb.label}-${index}`}
                        className={`odoo-breadcrumb-item${
                          isLast ? ' odoo-breadcrumb-item--active' : ''
                        }`}
                        aria-current={isLast ? 'page' : undefined}
                        data-testid={
                          isLast
                            ? 'cp-breadcrumb-current'
                            : 'cp-breadcrumb-item'
                        }>
                        {!isLast && crumb.onClick ? (
                          <button
                            type="button"
                            className="odoo-breadcrumb-link"
                            onClick={crumb.onClick}>
                            {crumb.label}
                          </button>
                        ) : (
                          <span>{crumb.label}</span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}

            <ActionsCog actions={actions} />
          </div>

          <SearchBox search={search} />

          <div className="odoo-cp-end">
            <Pager pager={pager} />
            <ViewSwitcher views={views} />
          </div>
        </div>
        {children}
      </div>
    </>
  );
};

export default OdooControlPanel;
