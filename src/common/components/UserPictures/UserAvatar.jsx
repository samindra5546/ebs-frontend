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
 */
const UserAvatar = ({ src, className = '', testId }) => {
  // Keyed by src, so a new picture gets a fresh attempt without an effect.
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span
      className={`${styles.avatar} ${className}`}
      data-testid={testId}
      data-has-image={showImage || undefined}
      aria-hidden="true">
      {showImage ? (
        <img
          className={styles.avatarImage}
          src={src}
          alt=""
          draggable={false}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <FiUser />
      )}
    </span>
  );
};

export default UserAvatar;
