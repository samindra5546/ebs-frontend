import { useState } from 'react';

export const PREVIEWABLE_IMAGE_EXTENSIONS = ['.png', '.gif', '.jpeg', '.jpg', '.svg'];

const getExtension = (name = '') => {
  const match = /\.[a-z0-9]+$/.exec(name?.toLowerCase() ?? '');
  return match?.[0] ?? '';
};

const classify = (name) => {
  const ext = getExtension(name);
  if (PREVIEWABLE_IMAGE_EXTENSIONS.includes(ext)) return 'image';
  if (ext === '.pdf') return 'pdf';
  return 'other';
};

const downloadFile = (url, fileName) => {
  fetch(url)
    .then((response) => response.blob())
    .then((blob) => {
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = blobUrl;
      a.download = fileName || 'downloaded_file';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    })
    .catch((err) => console.error('File download failed:', err));
};

// Shared "what kind of file is this / how do I show or download it" logic -
// classifies image/pdf/other from the file's URL or name, and exposes
// open/close/download so any existing (already-uploaded) attachment tile can
// render a preview without duplicating this branching logic. Takes a plain
// `url` (a full, ready-to-use link) rather than baseUrl+filePath, since
// different endpoints return the attachment location differently (some as
// one combined URL, some as separate parts) - callers build the full URL
// before passing it in.
const useAttachmentPreview = ({ url, fileName } = {}) => {
  const [isOpen, setIsOpen] = useState(false);

  const displayName = fileName || url?.split('/')?.pop()?.split('?')?.[0] || '';
  const kind = classify(displayName || url);

  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);
  const download = () => url && downloadFile(url, displayName);
  const handleTrigger = () => (kind === 'other' ? download() : open());

  return { kind, url, displayName, isOpen, open, close, download, handleTrigger };
};

export default useAttachmentPreview;
