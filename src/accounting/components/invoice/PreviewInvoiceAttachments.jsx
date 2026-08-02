import React, { Fragment, useMemo } from 'react';
import { Accordion } from 'react-bootstrap';
import useAttachmentPreview from '../common/useAttachmentPreview';
import AttachmentPreviewModal from '../common/AttachmentPreviewModal';
import { normalizeAttachment } from './normalizeAttachment';
import styles from './PreviewFiles.module.css';

/**
 * Read-only attachment viewer for a voucher.
 *
 * Takes either shape:
 *  - `files`  — a flat array in EITHER backend shape (requisition
 *               `voucherAttachments`, or row `attachments`); normalised here.
 *  - `groups` — pre-grouped sections from groupAttachmentsByRow(), so row-wise
 *               attachments can be shown under the line they belong to instead
 *               of one undifferentiated pile.
 * Passing both is fine; `groups` render after the flat list.
 *
 * Preview/download behaviour comes from the shared `useAttachmentPreview` +
 * `AttachmentPreviewModal` (the same pair the row-wise attachment tiles use).
 * This component previously carried its own copy of the modal, the
 * image-vs-other branching and the blob-download helper; that copy also never
 * previewed PDFs, even though its modal had a PDF branch, because `.pdf` wasn't
 * in its image list so a PDF always took the download path.
 */
export default function PreviewInvoiceAttachments({
  files,
  groups,
  title = 'Uploaded Files',
  setDeletedIds,
  deletedIds,
  hideDeleteBtn = false
}) {
  const sections = useMemo(() => {
    const isVisible = (file) => !deletedIds?.includes(file?.id);

    const flat = (files ?? []).map(normalizeAttachment).filter(isVisible);
    const grouped = (groups ?? [])
      .map((group) => ({ ...group, files: group.files.filter(isVisible) }))
      .filter((group) => group.files.length > 0);

    return [
      ...(flat.length ? [{ rowLabel: null, files: flat }] : []),
      ...grouped
    ];
  }, [files, groups, deletedIds]);

  const fileCount = useMemo(
    () => sections.reduce((sum, section) => sum + section.files.length, 0),
    [sections]
  );

  if (!sections.length) return null;

  const tiles = (
    <>
      {sections.map((section) => (
        <Fragment key={section.rowLabel ?? '__flat__'}>
          {section.rowLabel && (
            <div className="text-muted mt-2" style={{ fontSize: '0.8rem' }}>
              {section.rowLabel}
            </div>
          )}
          <div
            className="d-flex gap-3 overflow-auto"
            style={{ flexWrap: 'wrap' }}>
            {section.files.map((file) => (
              <AttachmentThumb
                key={file.id ?? file.url}
                file={file}
                hideDeleteBtn={hideDeleteBtn}
                onDelete={() => setDeletedIds?.(file.id)}
              />
            ))}
          </div>
        </Fragment>
      ))}
    </>
  );

  // Always collapsed to start (no defaultActiveKey) - a voucher's attachments
  // were pushing totals and the activity log off-screen. Same accordion
  // treatment as LogTimeline, which this sits next to in most of the views that
  // use it; the only difference is that one opens by default and this one
  // doesn't. The count in the header means the user can see there is something
  // in here without expanding.
  return (
    <Accordion className="mt-3">
      <Accordion.Item eventKey="attachments">
        <Accordion.Header>
          <span className="fw-bold">
            {title} ({fileCount})
          </span>
        </Accordion.Header>
        <Accordion.Body>{tiles}</Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
}

/**
 * One tile. Its own component because `useAttachmentPreview` is a hook and so
 * can't be called per-file inside the map.
 */
function AttachmentThumb({ file, hideDeleteBtn, onDelete }) {
  const { kind, isOpen, close, handleTrigger } = useAttachmentPreview({
    url: file.url,
    fileName: file.name
  });

  return (
    <div id="preview-img-container" className="pdf-loading position-relative">
      {kind === 'image' ? (
        <button
          type="button"
          className={`${styles['file-preview-style']} img-fluid p-1 d-flex justify-content-center align-items-center`}
          onClick={handleTrigger}>
          <img
            className="w-100 rounded h-100 img-fluid"
            src={file.url}
            alt={file.name}
          />
        </button>
      ) : (
        <button
          type="button"
          className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid d-flex justify-content-center align-items-center text-center border-0`}
          onClick={handleTrigger}>
          {kind === 'pdf' ? (
            <span className="fs-1 text-danger">.pdf</span>
          ) : (
            <>
              No preview available <br />
              Click To Download
            </>
          )}
        </button>
      )}

      <div className="d-flex flex-column" style={{ maxWidth: '100px' }}>
        {file.name && (
          <span
            title={file.name}
            style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              cursor: 'pointer'
            }}>
            {file.name}
          </span>
        )}
        {/* Only the row-attachment shape reports bytes, so this stays blank for
            requisition files rather than showing a misleading 0 B. */}
        {file.sizeLabel && (
          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
            {file.sizeLabel}
          </span>
        )}
      </div>

      <button
        type="button"
        className={`${styles['delete-btn']} position-absolute bg-white ${
          hideDeleteBtn ? 'd-none' : ''
        }`}
        onClick={onDelete}>
        <i
          className="material-icons material-icons--ad"
          style={{ fontSize: '18px' }}>
          close
        </i>
      </button>

      <AttachmentPreviewModal
        show={isOpen}
        onClose={close}
        url={file.url}
        kind={kind}
      />
    </div>
  );
}
