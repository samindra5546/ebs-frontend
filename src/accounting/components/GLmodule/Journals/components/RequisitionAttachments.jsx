// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { MdInsertDriveFile, MdPictureAsPdf } from 'react-icons/md';

// --- @accounting module ---
import AttachmentPreviewModal from '@accounting/components/common/AttachmentPreviewModal';
import useAttachmentPreview from '@accounting/components/common/useAttachmentPreview';
import { normalizeAttachment } from '@accounting/components/invoice/normalizeAttachment';

// --- other modules ---
import { REQUISITION_BASE_URL } from '@/constants/ServerEndpoints';
import requisitionAPI from '@requisition/helpers/requisitionAPI';

// --- local ---
import styles from './RequisitionAttachments.module.css';

const useImageThumbnail = (url, enabled) => {
  const [thumbUrl, setThumbUrl] = useState(null);

  useEffect(() => {
    if (!enabled || !url) return undefined;

    let objectUrl = null;
    let cancelled = false;

    requisitionAPI
      .get(url, { responseType: 'blob' })
      .then((response) => {
        if (cancelled) return;
        objectUrl = window.URL.createObjectURL(response.data);
        setThumbUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setThumbUrl(null);
      });

    return () => {
      cancelled = true;
      if (objectUrl) window.URL.revokeObjectURL(objectUrl);
      setThumbUrl(null);
    };
  }, [url, enabled]);

  return thumbUrl;
};

const AttachmentThumbTile = ({ file }) => {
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
    axiosInstance: requisitionAPI
  });
  const thumbUrl = useImageThumbnail(file.url, kind === 'image');
  const extLabel = file.ext?.replace('.', '') || 'file';

  return (
    <div className={styles.tile} data-testid="requisition-attachment">
      <button
        type="button"
        className={styles.thumb}
        onClick={handleTrigger}
        disabled={isLoading}
        title={kind === 'other' ? 'Download' : 'Preview'}>
        {kind === 'image' && thumbUrl ? (
          <img src={thumbUrl} alt={file.name} className={styles.thumbImage} />
        ) : (
          <span
            className={`${styles.thumbIcon} ${
              kind === 'pdf' ? styles.thumbIconPdf : ''
            }`}>
            {kind === 'pdf' ? (
              <MdPictureAsPdf size={30} />
            ) : (
              <MdInsertDriveFile size={30} />
            )}
            {extLabel}
          </span>
        )}
      </button>
      <span className={styles.name} title={file.name}>
        {file.name}
      </span>
      {file.sizeLabel && <span className={styles.size}>{file.sizeLabel}</span>}

      {isOpen && (
        <AttachmentPreviewModal
          show={isOpen}
          onClose={close}
          url={previewUrl}
          kind={kind}
        />
      )}
    </div>
  );
};

export default function RequisitionAttachments({ files, isLoading = false }) {
  const normalized = useMemo(
    () =>
      (files ?? []).map((file) =>
        normalizeAttachment(file, REQUISITION_BASE_URL)
      ),
    [files]
  );

  if (!isLoading && !normalized.length) return null;

  return (
    <div className={styles.strip} data-testid="requisition-attachments">
      <div className={styles.heading}>
        {isLoading
          ? 'Loading requisition attachments…'
          : `Requisition attachments (${normalized.length})`}
      </div>
      <div className={styles.tiles}>
        {normalized.map((file) => (
          <AttachmentThumbTile key={file.id ?? file.url} file={file} />
        ))}
      </div>
    </div>
  );
}
