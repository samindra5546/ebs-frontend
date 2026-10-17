// --- third-party packages ---
import { useMemo, useState } from 'react';
import { MdDownload } from 'react-icons/md';

// --- @revenue module ---
import { API } from '@revenue/api/endPoint';
import revenueAxiosInstance from '@revenue/Utils/revenueAxiosInstance';

// `s3Path` can hold several keys joined by a comma (", " in practice).
export const splitFileKeys = (s3Path) =>
  (s3Path ?? '')
    .split(',')
    .map((key) => key.trim())
    .filter(Boolean);

const downloadOne = async (key, fileName) => {
  const response = await revenueAxiosInstance.get(API.DOWNLOAD_FILE, {
    params: { key },
    responseType: 'blob'
  });
  const blobUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.style.display = 'none';
  link.href = blobUrl;
  link.download = fileName || key.split('/').pop() || 'download';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};

/**
 * Download icon for a row whose `s3Path` may list several stored files. One
 * click downloads every file at the same time, each through the same private,
 * Bearer-token blob request as `FileDownloadButton`.
 *
 * `fileName` is only used when there is exactly one file - a name shared by
 * several files would make them overwrite each other, so with more than one
 * each file is saved under the last segment of its own key.
 */
const MultiFileDownloadButton = ({ s3Path, fileName }) => {
  const [downloading, setDownloading] = useState(false);
  const fileKeys = useMemo(() => splitFileKeys(s3Path), [s3Path]);

  const handleDownload = async () => {
    setDownloading(true);
    // allSettled: one failing file must not stop the others. No toast (same
    // as the single-file button) - the icon just returns to idle.
    await Promise.allSettled(
      fileKeys.map((key) =>
        downloadOne(key, fileKeys.length === 1 ? fileName : undefined)
      )
    );
    setDownloading(false);
  };

  const enabled = fileKeys.length > 0 && !downloading;

  return (
    <button
      type="button"
      className="btn p-0 border-0 bg-transparent lh-1"
      title={
        fileKeys.length === 0
          ? 'No file'
          : fileKeys.length === 1
            ? 'Download'
            : `Download ${fileKeys.length} files`
      }
      aria-label="Download file"
      disabled={!enabled}
      onClick={handleDownload}
      style={{ opacity: enabled ? 1 : 0.4 }}>
      <MdDownload size={20} />
    </button>
  );
};

export default MultiFileDownloadButton;
