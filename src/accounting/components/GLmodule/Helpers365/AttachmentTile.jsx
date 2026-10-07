// --- third-party packages ---
import React from 'react';
import { MdDelete, MdInsertDriveFile } from 'react-icons/md';

// --- local ---
import AttachmentPreviewModal from '../../common/AttachmentPreviewModal';
import useAttachmentPreview from '../../common/useAttachmentPreview';

const EXT_COLORS = {
  pdf: '#DE2429',
  png: '#F2C3B9',
  jpg: '#D2E0D3',
  jpeg: '#D6CBBF',
  xls: '#28BE7E',
  csv: '#0D6A35',
  xlsx: '#1AB066',
  default: 'var(--primary)'
};

const LIGHT_TEXT_EXT = new Set(['xlsx', 'pdf']);

const extFromName = (name = '') =>
  /\.([a-z0-9]+)$/.exec(name?.toLowerCase() ?? '')?.[1] ?? '';

const FileIcon = ({ ext }) => {
  const bg = EXT_COLORS[ext] || EXT_COLORS.default;
  const textColor = LIGHT_TEXT_EXT.has(ext) ? '#fff' : 'inherit';

  return (
    <div
      style={{
        width: '2.25rem',
        height: '2.25rem',
        borderRadius: '0.5rem',
        backgroundColor: bg,
        color: textColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}>
      <MdInsertDriveFile size={18} />
    </div>
  );
};

// "Incl. Tax" box - shown inverted (checked <=> isIgnore false). onToggleIgnore
// flips isIgnore itself, so the toggle needs no inversion of its own.
const IgnoreCell = ({ showTaxColumn, isIgnore, onToggleIgnore }) => {
  if (!showTaxColumn) return null;

  return (
    <td className="text-center align-middle">
      <input
        type="checkbox"
        className="form-check-input"
        checked={!isIgnore}
        onChange={onToggleIgnore}
        title="Include in Tax Accounting"
        data-testid="attachment-extax"
      />
    </td>
  );
};

// Already-uploaded (server-side) attachment row - file name is clickable to
// preview (image/pdf) or download (anything else); delete only ever marks
// it for deferred deletion, never re-uploads or deletes immediately. A real
// sub-component (not an inline branch) so useAttachmentPreview is always
// called unconditionally at its own top level.
const ExistingAttachmentRow = ({
  url,
  fileName,
  size,
  isIgnore,
  onToggleIgnore,
  onRemove,
  showTaxColumn
}) => {
  const {
    kind,
    displayName,
    isOpen,
    isLoading,
    close,
    handleTrigger,
    url: previewUrl
  } = useAttachmentPreview({ url, fileName });
  const ext = extFromName(displayName);

  return (
    <tr data-testid="attachment-row" data-attachment-kind="existing">
      <td className="align-middle" style={{ width: '3rem' }}>
        <FileIcon ext={ext} />
      </td>
      <td className="align-middle">
        <button
          type="button"
          className="btn btn-link p-0 text-start text-decoration-none"
          onClick={handleTrigger}
          disabled={isLoading}
          title="Preview / Download">
          {isLoading ? 'Loading...' : displayName}
        </button>{' '}
        {size && <span className="text-muted fs-12">({size})</span>}
      </td>
      <IgnoreCell
        showTaxColumn={showTaxColumn}
        isIgnore={isIgnore}
        onToggleIgnore={onToggleIgnore}
      />
      <td className="text-center align-middle" style={{ width: '3rem' }}>
        <MdDelete
          size={18}
          style={{ cursor: 'pointer', color: 'var(--danger)' }}
          onClick={onRemove}
          title="Delete"
          data-testid="attachment-remove"
        />
      </td>

      {isOpen && (
        <AttachmentPreviewModal
          show={isOpen}
          onClose={close}
          url={previewUrl}
          kind={kind}
        />
      )}
    </tr>
  );
};

// A row per attachment (existing or new) in a plain table: icon+bg by file
// type, full file name (no truncation), an Ex. Tax checkbox gated by the
// same TaxPermission check as the row table, and a delete icon - every
// attribute a user needs to see at a glance, per row, instead of a grid of
// square tiles that hid the file name and Ex. Tax state.
const AttachmentTile = ({
  isExisting = false,
  url,
  fileName,
  onRemove,
  name,
  size,
  ext,
  isIgnore,
  onToggleIgnore,
  showTaxColumn
}) => {
  if (isExisting) {
    return (
      <ExistingAttachmentRow
        url={url}
        fileName={fileName}
        size={size}
        isIgnore={isIgnore}
        onToggleIgnore={onToggleIgnore}
        onRemove={onRemove}
        showTaxColumn={showTaxColumn}
      />
    );
  }

  return (
    <tr data-testid="attachment-row" data-attachment-kind="new">
      <td className="align-middle" style={{ width: '3rem' }}>
        <FileIcon ext={ext} />
      </td>
      <td className="align-middle">
        {name} <span className="text-muted fs-12">({size})</span>
      </td>
      <IgnoreCell
        showTaxColumn={showTaxColumn}
        isIgnore={isIgnore}
        onToggleIgnore={onToggleIgnore}
      />
      <td className="text-center align-middle" style={{ width: '3rem' }}>
        <MdDelete
          size={18}
          style={{ cursor: 'pointer', color: 'var(--danger)' }}
          onClick={onRemove}
          title="Delete"
          data-testid="attachment-remove"
        />
      </td>
    </tr>
  );
};

export default AttachmentTile;
