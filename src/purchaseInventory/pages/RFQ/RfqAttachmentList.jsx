// --- third-party packages ---
import { useState } from 'react';
import { MdDownload } from 'react-icons/md';

// --- @accounting module ---
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { notifyError } from '@accounting/utils/customToast';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';

/**
 * Files already saved on an RFQ. Each one is fetched on click from
 * `Rfq/DownloadAttachment/{attachmentId}` through the authenticated axios
 * instance (a bare link cannot send the Bearer token) and saved as a file.
 */
const RfqAttachmentList = ({ attachments = [] }) => {
  const [downloadingId, setDownloadingId] = useState(null);

  if (!attachments?.length) return null;

  const handleDownload = async (attachment) => {
    setDownloadingId(attachment?.id);
    try {
      const response = await accountingAxiosInstance.get(
        `${API.DOWNLOAD_RFQ_ATTACHMENT}/${attachment?.id}`,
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

  return (
    <ul className="list-unstyled mt-3 mb-0">
      {attachments.map((attachment) => (
        <li
          key={attachment?.id}
          className="d-flex justify-content-between align-items-center border rounded px-2 py-1 mb-1">
          <span className="text-truncate">
            {attachment?.fileName ?? attachment?.name ?? attachment?.id}
          </span>
          <button
            type="button"
            className="bg-transparent border-0 p-0"
            title="Download"
            disabled={downloadingId === attachment?.id}
            onClick={() => handleDownload(attachment)}>
            <MdDownload size={22} />
          </button>
        </li>
      ))}
    </ul>
  );
};

export default RfqAttachmentList;
