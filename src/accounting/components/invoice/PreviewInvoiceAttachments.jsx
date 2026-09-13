import React, { Fragment, useMemo } from 'react';
import { Accordion } from 'react-bootstrap';
import useAttachmentPreview from '../common/useAttachmentPreview';
import AttachmentPreviewModal from '../common/AttachmentPreviewModal';
import { normalizeAttachment } from './normalizeAttachment';
import accountingAxiosInstance from '@/accounting/utils/accountingAxiosInstance';
import { ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';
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
 * `fileBaseUrl` + `axiosInstance` pick WHICH service serves the file, and
 * travel together. They default to accounting, which is right for row
 * attachments; `voucherAttachments` are requisition-SOURCED and must be given
 * the requisition pair (AttachmentsSection.jsx shows the shape, though that
 * whole component is currently commented out of Journals/index.jsx). `groups`
 * are already
 * normalised by the caller, so their base is chosen at the
 * groupAttachmentsByRow() call site instead.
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
  hideDeleteBtn = false,
  fileBaseUrl = ACCOUNTING_BASE_URL,
  axiosInstance = accountingAxiosInstance
}) {
  const sections = useMemo(() => {
    const isVisible = (file) => !deletedIds?.includes(file?.id);

    const flat = (files ?? [])
      .map((file) => normalizeAttachment(file, fileBaseUrl))
      .filter(isVisible);
    const grouped = (groups ?? [])
      .map((group) => ({ ...group, files: group.files.filter(isVisible) }))
      .filter((group) => group.files.length > 0);

    return [
      ...(flat.length ? [{ rowLabel: null, files: flat }] : []),
      ...grouped
    ];
  }, [files, groups, deletedIds, fileBaseUrl]);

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
                axiosInstance={axiosInstance}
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
function AttachmentThumb({ file, axiosInstance, hideDeleteBtn, onDelete }) {
  // `previewUrl` is the hook's RESOLVED blob url - not `file.url`, which is the
  // bare endpoint/bucket link. The modal's <img>/<embed> cannot send a Bearer
  // token, so pointing them at `file.url` defeats the whole fetch-as-blob
  // approach; `open()` only flips isOpen after that fetch has already
  // succeeded, so by the time the modal renders the blob is sitting right here.
  const {
    kind,
    isOpen,
    isLoading,
    close,
    handleTrigger,
    url: previewUrl
  } = useAttachmentPreview({
    url: file.url,
    fileName: file.name,
    axiosInstance
  });

  return (
    <div id="preview-img-container" className="pdf-loading position-relative">
      {/* No <img> thumbnail. These files are served by the PRIVATE
          `/api/File/Download` route, and a browser <img> cannot attach the
          Bearer token it requires - so an eager thumbnail could only ever
          render the broken-image glyph (and there is no onError fallback
          here). The blob is fetched on demand by handleTrigger instead, which
          is also what Helpers365/AttachmentTile.jsx does. */}
      <button
        type="button"
        disabled={isLoading}
        className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid d-flex justify-content-center align-items-center text-center border-0`}
        onClick={handleTrigger}>
        {isLoading ? (
          'Loading…'
        ) : kind === 'pdf' ? (
          <span className="fs-1 text-danger">.pdf</span>
        ) : kind === 'image' ? (
          'Click To Preview'
        ) : (
          <>
            No preview available <br />
            Click To Download
          </>
        )}
      </button>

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
        url={previewUrl}
        kind={kind}
      />
    </div>
  );
}
