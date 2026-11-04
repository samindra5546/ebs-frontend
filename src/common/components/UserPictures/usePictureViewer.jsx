// --- third-party packages ---
import React, { useState } from 'react';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';

// --- local ---
import { USER_PICTURE } from './userPictureConfig';
import styles from './UserPictures.module.css';

/**
 * The saved picture on its own, at its full size: the profile picture as the
 * square it was cropped to (not the round mask), the cover as the whole
 * banner. Only the crop is ever uploaded, so this IS the actual stored image.
 * Uses the src already on screen - no second download.
 */
const PictureViewModal = ({ view, onClose }) => {
  // Keep the last picture while the dialog fades out, so it does not empty
  // itself mid-animation; the modal unmounts its body once it has closed.
  const [lastView, setLastView] = useState(view);
  if (view && view !== lastView) setLastView(view);
  const shown = view ?? lastView;
  const picture = shown ? USER_PICTURE[shown.kind] : null;

  return (
    <CommonModal
      show={Boolean(view)}
      onClose={onClose}
      title={picture?.title ?? ''}
      showCloseButton
      closeOnEscape
      size={picture?.aspect > 1 ? 'xl' : 'md'}
      bodyClassName={styles.viewBody}
      testId="picture-view-modal">
      {shown && (
        <img
          className={styles.viewImage}
          src={shown.src}
          alt={shown.alt}
          data-testid="picture-view-image"
        />
      )}
    </CommonModal>
  );
};

/**
 * Click-to-view for UserAvatar / UserCover:
 *   const { viewFor, viewer } = usePictureViewer();
 *   <UserAvatar onView={viewFor('profile', 'Profile picture of Jane')} />
 *   {viewer}
 */
const usePictureViewer = () => {
  const [view, setView] = useState(null);

  const viewFor = (kind, alt) => (src) => setView({ kind, src, alt });
  const viewer = <PictureViewModal view={view} onClose={() => setView(null)} />;

  return { viewFor, viewer };
};

export default usePictureViewer;
