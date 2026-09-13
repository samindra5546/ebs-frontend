import { useEffect, useRef, useState } from 'react';
import accountingAxiosInstance from '@/accounting/utils/accountingAxiosInstance';
import {
  getFileExtension,
  isPreviewableImage
} from '@/constants/allowedFileTypes';

// Kept as a named export for backward compatibility; the list itself is the
// project-wide one now (svg/gif dropped - see constants/allowedFileTypes.js).
export { ALLOWED_IMAGE_EXTENSIONS as PREVIEWABLE_IMAGE_EXTENSIONS } from '@/constants/allowedFileTypes';

const classify = (name) => {
  if (isPreviewableImage(name)) return 'image';
  if (getFileExtension(name) === '.pdf') return 'pdf';
  return 'other';
};

// Private attachment endpoints (`/api/File/Download`) require the same
// Bearer token every other accounting API call sends - a plain `fetch`/
// `<img src>` can't attach that header, so the file has to be pulled through
// accountingAxiosInstance (which does, via tokenInterceptorInjection) as a
// blob, then turned into a local object URL for the img/embed/download link
// to point at. `url` here is the full absolute URL the caller built (e.g. via
// getFileUrl) - axios uses an absolute `url` as-is (ignores its own
// baseURL) while still running the same request interceptor, so the token
// still gets attached.
// `client` defaults to the accounting instance. Other services (requisition,
// asset management) expose the same `/api/File/Download` route on their own
// host, and their axios instances are the same `axios.create({ baseURL }) +
// tokenInterceptorInjection` pair - only the baseURL differs, which an
// absolute `url` bypasses anyway. Passing the owning service's instance is
// still the right call: it keeps the request attributable to that service and
// survives either instance growing its own interceptors later.
const fetchAsObjectUrl = async (url, client) => {
  const response = await client.get(url, {
    responseType: 'blob'
  });
  return window.URL.createObjectURL(response.data);
};

const triggerDownload = (blobUrl, fileName) => {
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = blobUrl;
  a.download = fileName || 'downloaded_file';
  document.body.appendChild(a);
  a.click();
  a.remove();
};

// Shared "what kind of file is this / how do I show or download it" logic -
// classifies image/pdf/other from the file's URL or name, and exposes
// open/close/download so any existing (already-uploaded) attachment tile can
// render a preview without duplicating this branching logic. Takes a plain
// `url` (a full, ready-to-use link) rather than baseUrl+filePath, since
// different endpoints return the attachment location differently (some as
// one combined URL, some as separate parts) - callers build the full URL
// before passing it in.
//
// The returned `url` is NOT the input `url` - it's the resolved blob object
// URL, fetched (with auth) only once the user actually triggers a preview.
// Consumers must render the preview modal with THIS returned `url`, not the
// prop they passed in, or this fix has no effect.
const useAttachmentPreview = ({
  url,
  fileName,
  axiosInstance = accountingAxiosInstance
} = {}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const objectUrlRef = useRef(null);

  const displayName = fileName || url?.split('/')?.pop()?.split('?')?.[0] || '';
  const kind = classify(displayName || url);

  const revokeObjectUrl = () => {
    if (objectUrlRef.current) {
      window.URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  // Revoke on unmount too - not just on close() - so a tile that gets
  // removed/unmounted while its modal is open doesn't leak the blob URL.
  useEffect(() => () => revokeObjectUrl(), []);

  const open = async () => {
    if (!url) return;
    setIsLoading(true);
    try {
      const blobUrl = await fetchAsObjectUrl(url, axiosInstance);
      revokeObjectUrl();
      objectUrlRef.current = blobUrl;
      setPreviewUrl(blobUrl);
      setIsOpen(true);
    } catch (err) {
      console.error('Attachment preview failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const close = () => {
    revokeObjectUrl();
    setPreviewUrl(null);
    setIsOpen(false);
  };

  const download = async () => {
    if (!url) return;
    setIsLoading(true);
    try {
      const blobUrl = await fetchAsObjectUrl(url, axiosInstance);
      triggerDownload(blobUrl, displayName);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('File download failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTrigger = () => (kind === 'other' ? download() : open());

  return {
    kind,
    url: previewUrl,
    displayName,
    isOpen,
    isLoading,
    open,
    close,
    download,
    handleTrigger
  };
};

export default useAttachmentPreview;
