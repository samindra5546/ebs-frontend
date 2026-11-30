// --- third-party packages ---
import React, { useEffect, useRef, useState } from 'react';

// --- other modules ---
import UserAvatar from '@/common/components/UserPictures/UserAvatar';
import useUserImageSrc from '@/common/components/UserPictures/useUserImageSrc';
import { userImageKey } from '@/common/components/UserPictures/userPictureConfig';

// --- local ---
import RoleBadge from '../../components/common/RoleBadge';
import styles from './UserNameCell.module.css';

// Start the download a little before the row scrolls into view.
const NEAR_SCREEN_MARGIN = '200px 0px';

/**
 * True once the element has come near the screen; stays true after that.
 * Each picture is its own authenticated download, and the By role view can
 * render up to 1000 rows at once, so only the rows a person scrolls to fetch
 * theirs. Does nothing (stays false) while `isWanted` is false.
 */
const useNearScreen = (ref, isWanted) => {
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (!isWanted || isNear) return undefined;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: NEAR_SCREEN_MARGIN }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, isWanted, isNear]);

  return isNear;
};

/** Users table, first column: profile picture, name and (optionally) role. */
const UserNameCell = ({ user, withRolePill = false }) => {
  const cellRef = useRef(null);
  const hasPicture = Boolean(userImageKey(user?.profileImage));
  const isNearScreen = useNearScreen(cellRef, hasPicture);
  const src = useUserImageSrc(user?.profileImage, { enabled: isNearScreen });

  return (
    <span ref={cellRef} className={styles.cell}>
      <UserAvatar src={src} testId="user-avatar" />
      <span>{user?.userName}</span>
      {withRolePill && <RoleBadge roleName={user?.roleName} />}
    </span>
  );
};

export default UserNameCell;
