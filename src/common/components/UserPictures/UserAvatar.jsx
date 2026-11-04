// --- third-party packages ---
import React, { useState } from 'react';
import { FiUser } from 'react-icons/fi';

// --- local ---
import styles from './UserPictures.module.css';

/**
 * Round profile picture, or the person icon when there is none or it fails to
 * load. Decorative (`alt=""`): every caller shows the user's name beside it.
 * Size it from the caller with `--avatar-size`, and `--avatar-ring` for the
 * card-coloured ring used where it overlaps a cover photo.
 *
 * `onView` (optional) makes it a button that opens the full picture - only
 * while a picture is actually showing, so the placeholder is never clickable.
 */
const UserAvatar = ({
  src,
  className = '',
  testId,
  onView,
  viewLabel = 'View profile picture'
}) => {
  // Keyed by src, so a new picture gets a fresh attempt without an effect.
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;

  const content = showImage ? (
    <img
      className={styles.avatarImage}
      src={src}
      alt=""
      draggable={false}
      onError={() => setFailedSrc(src)}
    />
  ) : (
    <FiUser />
  );

  if (showImage && onView) {
    return (
      <button
        type="button"
        className={`${styles.avatar} ${styles.viewable} ${className}`}
        onClick={() => onView(src)}
        aria-label={viewLabel}
        title={viewLabel}
        data-testid={testId}
        data-has-image>
        {content}
      </button>
    );
  }

  return (
    <span
      className={`${styles.avatar} ${className}`}
      data-testid={testId}
      data-has-image={showImage || undefined}
      aria-hidden="true">
      {content}
    </span>
  );
};

export default UserAvatar;
