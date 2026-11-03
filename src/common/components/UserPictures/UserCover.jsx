// --- third-party packages ---
import React, { useState } from 'react';

// --- local ---
import styles from './UserPictures.module.css';

/**
 * Cover photo band, or a tinted placeholder when there is none or it fails to
 * load. The caller sets the size (an aspect-ratio or a height); the image
 * always fills it, cropping from the centre if the box is not exactly the
 * crop's 4:1. Children render on top (e.g. edit buttons).
 */
const UserCover = ({ src, className = '', style, testId, children }) => {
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
      {children}
    </div>
  );
};

export default UserCover;
