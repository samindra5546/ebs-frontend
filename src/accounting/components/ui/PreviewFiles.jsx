import React from 'react';
import styles from './PreviewFiles.module.css';
import useAttachmentPreview from '../common/useAttachmentPreview';
import AttachmentPreviewModal from '../common/AttachmentPreviewModal';
import accountingAxiosInstance from '@/accounting/utils/accountingAxiosInstance';
import { ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';
import { getFileUrl } from '@/utilities/fileUrlUtils';

/**
 * Attachment tiles for a record that already has uploaded files.
 *
 * Files live in a PRIVATE bucket, so the raw `${baseUrl}/${filePath}` the API
 * returns is not fetchable: it 403s, and no `<img src>` / `<a href>` can
 * authenticate. This used to render exactly those raw URLs, which is why every
 * requisition attachment showed the "no preview available" fallback.
 *
 * Every file is now pulled through `/api/File/Download?key=<filePath>` as an
 * authenticated blob (`useAttachmentPreview`), the same way voucher
 * attachments already worked.
 *
 * `fileBaseUrl` + `axiosInstance` pick WHICH service serves the file. They
 * travel together and default to accounting; the requisition module passes its
 * own pair via RequisitionPreviewFiles, because requisition is a separate
 * service on a separate port with its own copy of the route. Only `filePath`
 * (the object key) is used - the `baseUrl` the API returns points at the
 * bucket, not at a service that can authorise the read.
 */
export default function PreviewFiles({
  files,
  setDeletedIds,
  deletedIds,
  hideDeleteBtn = false,
  fileBaseUrl = ACCOUNTING_BASE_URL,
  axiosInstance = accountingAxiosInstance
}) {
  const visibleFiles = (files ?? []).filter(
    (file) => !deletedIds?.includes(file?.id)
  );

  if (!visibleFiles.length) return null;

  return (
    <div className="d-flex mt-3 gap-3 overflow-auto" style={{ flexWrap: 'wrap' }}>
      {visibleFiles.map((file) => (
        <PreviewFileTile
          key={file?.id ?? file?.filePath}
          file={file}
          fileBaseUrl={fileBaseUrl}
          axiosInstance={axiosInstance}
          hideDeleteBtn={hideDeleteBtn}
          onDelete={() => setDeletedIds?.(file?.id)}
        />
      ))}
    </div>
  );
}

/**
 * One tile. Its own component because `useAttachmentPreview` is a hook and so
 * cannot be called per-file inside the map.
 */
function PreviewFileTile({
  file,
  fileBaseUrl,
  axiosInstance,
  hideDeleteBtn,
  onDelete
}) {
  // Some endpoints send `fileName`, others only `filePath` (e.g. requisition
  // attachments) - derive a label either way so no tile is left unlabelled.
  const fileName =
    file?.fileName || file?.filePath?.split('/')?.pop()?.split('?')?.[0] || '';

  const { kind, url, isOpen, isLoading, close, handleTrigger } =
    useAttachmentPreview({
      url: file?.filePath
        ? getFileUrl(fileBaseUrl, file.filePath, false)
        : null,
      fileName,
      axiosInstance
    });

  const label =
    kind === 'pdf' ? (
      <span className="fs-1 text-danger">.pdf</span>
    ) : (
      <>
        {kind === 'image' ? 'Click To Preview' : 'No preview available'}
        <br />
        {kind === 'image' ? '' : 'Click To Download'}
      </>
    );

  return (
    <div id="preview-img-container" className="pdf-loading position-relative">
      {/* No thumbnail: rendering one would need a second authenticated fetch
          per tile on mount, for files the user may never open. The blob is
          fetched on demand by handleTrigger instead. */}
      <button
        type="button"
        disabled={isLoading}
        className={`${styles['file-preview-style']} ${styles['xlc-bg']} img-fluid d-flex justify-content-center align-items-center text-center border-0`}
        onClick={handleTrigger}>
        {isLoading ? 'Loading…' : label}
      </button>

      {!!fileName && (
        <span
          title={fileName}
          className="d-block"
          style={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '100px',
            cursor: 'pointer'
          }}>
          {fileName?.length > 22 ? `${fileName.slice(0, 22)}...` : fileName}
        </span>
      )}

      <button
        type="button"
        className={`${styles['delete-btn']} position-absolute bg-white ${
          hideDeleteBtn ? 'd-none' : ''
        }`}
        onClick={onDelete}>
        <i className="material-icons material-icons--ad">close</i>
      </button>

      {/* `url` here is the hook's RESOLVED blob url, never the input url - the
          modal's <img>/<embed> cannot send a Bearer token, so pointing it at
          the endpoint would defeat the whole fetch-as-blob approach. */}
      <AttachmentPreviewModal
        show={isOpen}
        onClose={close}
        url={url}
        kind={kind}
      />
    </div>
  );
}
