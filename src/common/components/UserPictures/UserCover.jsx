// --- third-party packages ---
import React, { useState } from 'react';

// --- local ---
import styles from './UserPictures.module.css';

/**
 * Cover photo band, or a tinted placeholder when there is none or it fails to
 * load. The caller gives it the crop's aspect (USER_PICTURE.cover.aspect) so
 * the whole crop shows; `--cover-min-height` keeps it from getting too thin
 * on a phone, where the photo is then trimmed at the sides. Children render
 * on top (e.g. edit buttons).
 *
 * `onView` (optional) opens the full photo when the band is clicked - only
 * while a photo is showing. It is a full-size button BEHIND the children, so
 * the edit buttons on top still work (a button cannot contain buttons).
 */
const UserCover = ({
  src,
  className = '',
  style,
  testId,
  onView,
  viewLabel = 'View cover photo',
  children
}) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div
      className={`${styles.cover} ${className}`}
      style={style}
      data-testid={testId}
      data-has-image={showImage || undefined}>
      {showImage && (
        <img
          className={styles.coverImage}
          src={src}
          alt=""
          draggable={false}
          onError={() => setFailedSrc(src)}
        />
      )}
      {showImage && onView && (
        <button
          type="button"
          className={styles.coverViewButton}
          onClick={() => onView(src)}
          aria-label={viewLabel}
          title={viewLabel}
          data-testid={testId ? `${testId}-view` : undefined}
        />
      )}
      {children}
    </div>
  );
};

export default UserCover;
