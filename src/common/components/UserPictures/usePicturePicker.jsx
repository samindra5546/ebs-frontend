// --- third-party packages ---
import React, { useRef, useState } from 'react';

// --- other modules ---
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import ImageCropModal from './ImageCropModal';
import {
  PICTURE_ACCEPT,
  USER_PICTURE,
  validatePictureFile
} from './userPictureConfig';

/**
 * Pick a file -> check it -> crop it, for either picture kind. `pick(kind)`
 * opens the file chooser; `onCropped(kind, file)` receives the cropped JPEG.
 * Render `elements` once (the hidden inputs + the crop dialog).
 *
 * Shared by the admin Users form (keeps the file in the form until Submit)
 * and /user-profile (saves it straight away).
 */
const usePicturePicker = ({ onCropped, testIdPrefix }) => {
  const profileInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const requestIdRef = useRef(0);
  const [cropRequest, setCropRequest] = useState(null);

  const pick = (kind) =>
    (kind === 'cover' ? coverInputRef : profileInputRef).current?.click();

  const handleFileChosen = (kind) => (event) => {
    const [file] = event.target.files ?? [];
    // Cleared so picking the same file again still fires a change.
    event.target.value = '';
    if (!file) return;
    const problem = validatePictureFile(file);
    if (problem) {
      notifyError(problem);
      return;
    }
    requestIdRef.current += 1;
    setCropRequest({
      id: requestIdRef.current,
      file,
      picture: USER_PICTURE[kind]
    });
  };

  const handleApply = (croppedFile) => {
    if (!cropRequest) return;
    const { kind } = cropRequest.picture;
    setCropRequest(null);
    onCropped(kind, croppedFile);
  };

  const elements = (
    <>
      <input
        ref={profileInputRef}
        type="file"
        accept={PICTURE_ACCEPT}
        hidden
        onChange={handleFileChosen('profile')}
        data-testid={`${testIdPrefix}-profile-input`}
      />
      <input
        ref={coverInputRef}
        type="file"
        accept={PICTURE_ACCEPT}
        hidden
        onChange={handleFileChosen('cover')}
        data-testid={`${testIdPrefix}-cover-input`}
      />
      <ImageCropModal
        request={cropRequest}
        onApply={handleApply}
        onCancel={() => setCropRequest(null)}
      />
    </>
  );

  return { pick, elements };
};

export default usePicturePicker;
