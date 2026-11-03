// --- third-party packages ---
import { useLayoutEffect, useState } from 'react';

/**
 * A blob: URL for a File/Blob, revoked when the blob changes or the component
 * unmounts. Created in an effect rather than a memo so StrictMode's
 * mount-unmount-mount cannot revoke the URL it is still rendering; a layout
 * effect so a newly picked file never paints a frame without its preview.
 */
const useObjectUrl = (blob) => {
  const [entry, setEntry] = useState({ blob: null, url: null });

  useLayoutEffect(() => {
    if (!blob) {
      setEntry({ blob: null, url: null });
      return undefined;
    }
    const url = URL.createObjectURL(blob);
    setEntry({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  // Never hand out a URL that belongs to the previous blob (already revoked).
  return blob && entry.blob === blob ? entry.url : null;
};

export default useObjectUrl;
