// --- third-party packages ---
import { useState } from 'react';
import { MdDownload } from 'react-icons/md';

// --- @revenue module ---
import { API } from '@revenue/api/endPoint';
import revenueAxiosInstance from '@revenue/Utils/revenueAxiosInstance';

/**
 * Download icon for one stored file. `fileKey` (a row's `s3Path`) goes to
 * `api/File/Download` as `key`. The file is private - it needs the Bearer
 * token - so it is pulled as a blob through the revenue axios instance and
 * saved from an object URL, never linked to directly. A row with no key (empty
 * `s3Path`) shows a disabled icon.
 */
const FileDownloadButton = ({ fileKey, fileName }) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const response = await revenueAxiosInstance.get(API.DOWNLOAD_FILE, {
        params: { key: fileKey },
        responseType: 'blob'
      });
      const blobUrl = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.style.display = 'none';
      link.href = blobUrl;
      link.download = fileName || fileKey.split('/').pop() || 'download';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      // No toast (by request): the icon just returns to its idle state below.
    } finally {
      setDownloading(false);
    }
  };

  const enabled = !!fileKey && !downloading;

  return (
    <button
      type="button"
      className="btn p-0 border-0 bg-transparent lh-1"
      title={fileKey ? 'Download' : 'No file'}
      aria-label="Download file"
      disabled={!enabled}
      onClick={handleDownload}
      style={{ opacity: enabled ? 1 : 0.4 }}>
      <MdDownload size={20} />
    </button>
  );
};

export default FileDownloadButton;
