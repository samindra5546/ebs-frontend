// --- third-party packages ---
import React, { useState } from 'react';
import { MdDelete, MdPhotoCamera } from 'react-icons/md';

// --- other modules ---
import UserAvatar from '@/common/components/UserPictures/UserAvatar';
import UserCover from '@/common/components/UserPictures/UserCover';
import useObjectUrl from '@/common/components/UserPictures/useObjectUrl';
import usePicturePicker from '@/common/components/UserPictures/usePicturePicker';
import usePictureViewer from '@/common/components/UserPictures/usePictureViewer';
import useUserImageSrc from '@/common/components/UserPictures/useUserImageSrc';
import {
  USER_PICTURE,
  userImageKey
} from '@/common/components/UserPictures/userPictureConfig';
import pictureStyles from '@/common/components/UserPictures/UserPictures.module.css';
import { useUserContext } from '@/context/UserProvider';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import useOwnPicturesUpdate from './useOwnPicturesUpdate';
import styles from './ProfileHeader.module.css';

const FILE_FIELD = { profile: 'profilePicture', cover: 'coverPicture' };
const REMOVE_FIELD = {
  profile: 'removeProfilePicture',
  cover: 'removeCoverPicture'
};

/**
 * Cover photo + profile picture above the /user-profile tabs, from
 * GetUserInfobyToken. The user can change or remove their OWN pictures here
 * (and nothing else); each change is saved straight away.
 */
const ProfileHeader = () => {
  const { userData } = useUserContext() ?? {};
  const { savePictures, isSaving } = useOwnPicturesUpdate();
  // Click either picture to see the saved image whole.
  const { viewFor, viewer } = usePictureViewer();
  const ownerName = userData?.userName ?? 'you';
  // The change being saved, shown at once and dropped if the save fails.
  const [pending, setPending] = useState(null);
  const pendingUrl = useObjectUrl(pending?.file ?? null);

  // Whether a picture is SAVED (labels, Remove) comes from the record; what is
  // shown comes from its download, which may still be in flight.
  const hasSavedProfile = Boolean(userImageKey(userData?.profileImage));
  const hasSavedCover = Boolean(userImageKey(userData?.coverImage));
  const savedProfileSrc = useUserImageSrc(userData?.profileImage);
  const savedCoverSrc = useUserImageSrc(userData?.coverImage);
  const shownUrl = (kind, savedUrl) => {
    if (pending?.kind !== kind) return savedUrl;
    return pending.removed ? null : pendingUrl;
  };

  const save = async (kind, changes, preview) => {
    setPending({ kind, ...preview });
    await savePictures(changes);
    setPending(null);
  };

  const picker = usePicturePicker({
    testIdPrefix: 'profile',
    onCropped: (kind, file) =>
      save(kind, { [FILE_FIELD[kind]]: file }, { file })
  });

  const remove = async (kind) => {
    const confirmed = await checkForConfirmation({
      title: `Remove your ${USER_PICTURE[kind].label}?`,
      msg: 'It will no longer be shown on your profile or the home page.',
      isWarning: true,
      confirmButtonText: 'Yes, remove it'
    });
    if (confirmed) {
      await save(kind, { [REMOVE_FIELD[kind]]: true }, { removed: true });
    }
  };

  const profileActionLabel = hasSavedProfile
    ? 'Change profile picture'
    : 'Add profile picture';

  return (
    <section
      className={`card mx-2 mb-4 ${styles.header}`}
      data-testid="profile-header">
      <UserCover
        src={shownUrl('cover', savedCoverSrc)}
        style={{ aspectRatio: USER_PICTURE.cover.aspect }}
        testId="profile-cover"
        onView={viewFor('cover', `Cover photo of ${ownerName}`)}>
        <div className={pictureStyles.photoActions}>
          <button
            type="button"
            className={pictureStyles.photoButton}
            onClick={() => picker.pick('cover')}
            disabled={isSaving}
            data-testid="profile-cover-change">
            <MdPhotoCamera size={18} aria-hidden="true" />
            <span>
              {hasSavedCover ? 'Edit cover photo' : 'Add cover photo'}
            </span>
          </button>
          {hasSavedCover && (
            <button
              type="button"
              className={pictureStyles.photoButton}
              onClick={() => remove('cover')}
              disabled={isSaving}
              aria-label="Remove cover photo"
              title="Remove cover photo"
              data-testid="profile-cover-remove">
              <MdDelete size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </UserCover>

      <div className={styles.identity}>
        <div className={styles.avatarWrap}>
          <UserAvatar
            src={shownUrl('profile', savedProfileSrc)}
            className={styles.avatar}
            testId="profile-avatar"
            onView={viewFor('profile', `Profile picture of ${ownerName}`)}
          />
          <button
            type="button"
            className={pictureStyles.avatarEditButton}
            onClick={() => picker.pick('profile')}
            disabled={isSaving}
            aria-label={profileActionLabel}
            title={profileActionLabel}
            data-testid="profile-avatar-change">
            <MdPhotoCamera size={18} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.text}>
          <h2 className={styles.name} data-testid="profile-name">
            {userData?.userName}
          </h2>
          <div className={styles.meta}>
            {userData?.roleName && (
              <span className="badge badge-primary">{userData.roleName}</span>
            )}
            {userData?.email && (
              <span className={styles.email}>{userData.email}</span>
            )}
          </div>
          <div className={styles.pictureActions}>
            <button
              type="button"
              className={`btn-link ${pictureStyles.linkButton}`}
              onClick={() => picker.pick('profile')}
              disabled={isSaving}>
              {profileActionLabel}
            </button>
            {hasSavedProfile && (
              <button
                type="button"
                className={`btn-link ${pictureStyles.linkButton} ${pictureStyles.linkDanger}`}
                onClick={() => remove('profile')}
                disabled={isSaving}
                data-testid="profile-avatar-remove">
                Remove
              </button>
            )}
            {isSaving && <output className={styles.saving}>Saving...</output>}
          </div>
        </div>
      </div>

      {picker.elements}
      {viewer}
    </section>
  );
};

export default ProfileHeader;
