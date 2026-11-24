// --- third-party packages ---
import { useState } from 'react';
import { MdDelete, MdDownload } from 'react-icons/md';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

/**
 * Files saved on a quotation. Each one is fetched on click from
 * `Quotation/DownloadAttachment/{attachmentId}` through the authenticated axios
 * instance (a bare link cannot send the Bearer token) and saved as a file.
 * Delete calls `Quotation/DeleteAttachment/{attachmentId}` straight away.
 *
 * `downloadEndpoint` lets the page list the RFQ's own files (they are the
 * RFQ's records, so they download from the RFQ endpoint); those never get a
 * delete button.
 */
const QuotationAttachmentList = ({
  attachments = [],
  canDelete = false,
  canDownload = true,
  // Shows just the file name; clicking the name downloads it (no icon).
  nameOnly = false,
  onDeleted,
  // Receives the deleted attachment, for pages that drop it from their own list.
  onAttachmentDeleted,
  downloadEndpoint = API.DOWNLOAD_QUOTATION_ATTACHMENT,
  deleteEndpoint = API.DELETE_QUOTATION_ATTACHMENT
}) => {
  const [downloadingId, setDownloadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  if (!attachments?.length) return null;

  const handleDownload = async (attachment) => {
    setDownloadingId(attachment?.id);
    try {
      const response = await purchaseInventoryAxiosInstance.get(
        `${downloadEndpoint}/${attachment?.id}`,
        { responseType: 'blob' }
      );

      const blobUrl = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.style.display = 'none';
      link.href = blobUrl;
      link.download = attachment?.fileName ?? attachment?.name ?? 'attachment';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Failed to download attachment'
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (attachment) => {
    const confirmed = await checkForConfirmation({
      msg: `Deleting "${attachment?.fileName ?? 'this attachment'}", you won't be able to revert this!`,
      isWarning: true
    });
    if (!confirmed) return;

    setDeletingId(attachment?.id);
    try {
      await purchaseInventoryAxiosInstance.delete(
        `${deleteEndpoint}/${attachment?.id}`
      );
      notifySuccess('Attachment deleted successfully');
      onAttachmentDeleted?.(attachment);
      onDeleted?.();
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Failed to delete attachment'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <ul className="list-unstyled mt-1 mb-0">
      {attachments.map((attachment) => (
        <li
          key={attachment?.id}
          className="d-flex justify-content-between align-items-center border rounded px-2 py-1 mb-1">
          {nameOnly && canDownload ? (
            <button
              type="button"
              className="bg-transparent border-0 p-0 text-start text-truncate text-primary"
              title="Download"
              disabled={downloadingId === attachment?.id}
              onClick={() => handleDownload(attachment)}>
              {attachment?.fileName ?? attachment?.name ?? attachment?.id}
            </button>
          ) : (
            <span className="text-truncate">
              {attachment?.fileName ?? attachment?.name ?? attachment?.id}
            </span>
          )}
          <div className="d-flex align-items-center flex-shrink-0 ms-2">
            {canDownload && !nameOnly && (
              <button
                type="button"
                className="bg-transparent border-0 p-0"
                title="Download"
                disabled={downloadingId === attachment?.id}
                onClick={() => handleDownload(attachment)}>
                <MdDownload size={22} />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                className="bg-transparent border-0 p-0 ms-2 text-danger"
                title="Delete"
                disabled={deletingId === attachment?.id}
                onClick={() => handleDelete(attachment)}>
                <MdDelete size={22} />
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
};

export default QuotationAttachmentList;
