// --- third-party packages ---
import React from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import { BsListUl } from 'react-icons/bs';
import { MdAdd, MdDownload, MdFilterList } from 'react-icons/md';

// --- local ---
import { ActionsCog } from './OdooControlPanel';

// Folded into the control-panel pattern (spec §5.7):
//   left  — card title
//   right — Filters toggle (secondary) → Actions cog (bulk/export) → the ONE
//           primary action ("New")
//
// Bulk/destructive work (Export/Download, List) now lives inside the Actions
// cog rather than as toolbar buttons, per the skill's button rules. Every
// public prop is unchanged, so all 85 call sites keep working.
//
// `New` and the filter-panel `Search` button (CommonFilterFields) are mutually
// exclusive by construction — `New` is hidden while `searchlayout` is open —
// so a list screen always has exactly one `.btn-primary`.
const CommonCardHeader = ({
  title,
  searchlayout,
  setSearchLayout,
  addbtn,
  handleAdd,
  handleClose,
  refetch = () => null,
  enableExport,
  disabledAdd,
  disabledFilter,
  handleExport,
  excelIsLoading,
  showCardBadge,
  badgeContent,
  showList = false,
  showListAction
}) => {
  const cogActions = [
    enableExport && {
      key: 'export',
      label: excelIsLoading ? 'Downloading...' : 'Download',
      icon: <MdDownload size={24} />,
      disabled: !!excelIsLoading,
      onClick: handleExport
    },
    showList && {
      key: 'list',
      label: 'List',
      icon: <BsListUl size={24} />,
      onClick: () => showListAction && showListAction()
    }
  ].filter(Boolean);

  return (
    <div className="odoo-card-header" data-testid="card-header">
      <h4 className="odoo-card-title" data-testid="card-header-title">
        {title}
      </h4>

      <div className="odoo-card-header-actions">
        {showCardBadge && badgeContent && (
          <span className="odoo-badge odoo-badge--muted">{badgeContent}</span>
        )}

        {!disabledFilter && !addbtn && (
          <button
            type="button"
            className="btn btn-secondary odoo-btn"
            data-testid="card-header-filter"
            onClick={() => {
              if (searchlayout) {
                setSearchLayout(false);
                refetch();
              } else {
                setSearchLayout(true);
              }
            }}
            aria-expanded={!!searchlayout}>
            <MdFilterList size={18} aria-hidden="true" />
            <span>{searchlayout ? 'Close Filters' : 'Filters'}</span>
          </button>
        )}

        <ActionsCog actions={cogActions} />

        {addbtn ? (
          <button
            type="button"
            className="odoo-icon-btn"
            data-testid="card-header-close"
            onClick={() => handleClose()}
            aria-label="Close"
            title="Close">
            <AiOutlineClose size={18} />
          </button>
        ) : (
          !disabledAdd &&
          !searchlayout && (
            <button
              type="button"
              className="btn btn-primary odoo-btn"
              data-testid="card-header-add"
              onClick={() => handleAdd()}>
              <MdAdd size={18} aria-hidden="true" />
              <span>New</span>
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default CommonCardHeader;
