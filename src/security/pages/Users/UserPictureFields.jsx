// --- third-party packages ---
import React from 'react';
import { useController } from 'react-hook-form';
import { MdDelete, MdPhotoCamera } from 'react-icons/md';

// --- other modules ---
import UserAvatar from '@/common/components/UserPictures/UserAvatar';
import UserCover from '@/common/components/UserPictures/UserCover';
import useObjectUrl from '@/common/components/UserPictures/useObjectUrl';
import usePicturePicker from '@/common/components/UserPictures/usePicturePicker';
// 2026-11-04 (user decision): click-to-view is on /user-profile only - not
// on this form. Uncomment the lines marked VIEW to restore it.
// import usePictureViewer from '@/common/components/UserPictures/usePictureViewer'; // VIEW
import useUserImageSrc from '@/common/components/UserPictures/useUserImageSrc';
import {
  USER_PICTURE,
  userImageKey
} from '@/common/components/UserPictures/userPictureConfig';
import pictureStyles from '@/common/components/UserPictures/UserPictures.module.css';

// --- local ---
import styles from './UserPictureFields.module.css';

/**
 * One picture as two form fields: `name` holds a newly cropped File (or null)
 * and `removeName` marks the SAVED picture for removal on update. Neither set
 * means "keep what is saved". `saved` is the record from User/Get: whether it
 * exists drives the buttons, its (authenticated) download drives the preview.
 */
const usePictureSlot = ({ control, name, removeName, saved }) => {
  const { field: fileField } = useController({ control, name });
  const { field: removeField } = useController({ control, name: removeName });
  const newFileUrl = useObjectUrl(fileField.value);
  const savedUrl = useUserImageSrc(saved);
  const hasSaved = Boolean(userImageKey(saved));
  const isRemovingSaved = hasSaved && Boolean(removeField.value);

  let previewUrl = savedUrl;
  if (fileField.value) previewUrl = newFileUrl;
  else if (isRemovingSaved) previewUrl = null;

  return {
    previewUrl,
    hasPicture: Boolean(fileField.value) || (hasSaved && !isRemovingSaved),
    isRemovingSaved: isRemovingSaved && !fileField.value,
    apply: (file) => {
      fileField.onChange(file);
      removeField.onChange(false);
    },
    remove: () => {
      fileField.onChange(null);
      removeField.onChange(hasSaved);
    },
    undoRemove: () => removeField.onChange(false)
  };
};

/**
 * Cover photo + profile picture for the Users create/update form, laid out
 * like the profile header they feed: the round picture overlaps the cover's
 * bottom edge. Picking a file opens the crop dialog; only the crop is kept.
 */
const UserPictureFields = ({ control, savedProfileImage, savedCoverImage }) => {
  const profile = usePictureSlot({
    control,
    name: 'profilePicture',
    removeName: 'removeProfilePicture',
    saved: savedProfileImage
  });
  const cover = usePictureSlot({
    control,
    name: 'coverPicture',
    removeName: 'removeCoverPicture',
    saved: savedCoverImage
  });
  const slots = { profile, cover };

  // VIEW (hidden 2026-11-04, see the import note):
  // const { viewFor, viewer } = usePictureViewer();

  // The crop stays in the form until Submit / Update.
  const picker = usePicturePicker({
    testIdPrefix: 'user-form',
    onCropped: (kind, file) => slots[kind].apply(file)
  });

  return (
    <div className={styles.editor} data-testid="user-form-pictures">
      <UserCover
        src={cover.previewUrl}
        className={styles.cover}
        style={{ aspectRatio: USER_PICTURE.cover.aspect }}
        testId="user-form-cover-preview"
        // onView={viewFor('cover', 'Cover photo')} // VIEW
      >
        <div className={pictureStyles.photoActions}>
          <button
            type="button"
            className={pictureStyles.photoButton}
            onClick={() => picker.pick('cover')}
            data-testid="user-form-cover-change">
            <MdPhotoCamera size={18} aria-hidden="true" />
            <span>{cover.hasPicture ? 'Change cover' : 'Add cover photo'}</span>
          </button>
          {cover.hasPicture && (
            <button
              type="button"
              className={pictureStyles.photoButton}
              onClick={cover.remove}
              aria-label="Remove cover photo"
              title="Remove cover photo"
              data-testid="user-form-cover-remove">
              <MdDelete size={18} aria-hidden="true" />
            </button>
          )}
        </div>
        {cover.isRemovingSaved && (
          <p className={styles.coverNote}>
            Cover photo will be removed when you update.{' '}
            <button
              type="button"
              className={`btn-link ${pictureStyles.linkButton}`}
              onClick={cover.undoRemove}>
              Undo
            </button>
          </p>
        )}
      </UserCover>

      <div className={styles.identity}>
        <div className={styles.avatarWrap}>
          <UserAvatar
            src={profile.previewUrl}
            className={styles.avatar}
            testId="user-form-profile-preview"
            // onView={viewFor('profile', 'Profile picture')} // VIEW
          />
          <button
            type="button"
            className={pictureStyles.avatarEditButton}
            onClick={() => picker.pick('profile')}
            aria-label={
              profile.hasPicture
                ? 'Change profile picture'
                : 'Add profile picture'
            }
            title={
              profile.hasPicture
                ? 'Change profile picture'
                : 'Add profile picture'
            }
            data-testid="user-form-profile-change">
            <MdPhotoCamera size={18} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.identityText}>
          <span className={styles.label}>Profile picture</span>
          {profile.isRemovingSaved ? (
            <span className={styles.hint}>
              Will be removed when you update.{' '}
              <button
                type="button"
                className={`btn-link ${pictureStyles.linkButton}`}
                onClick={profile.undoRemove}>
                Undo
              </button>
            </span>
          ) : (
            <span className={styles.actions}>
              <button
                type="button"
                className={`btn-link ${pictureStyles.linkButton}`}
                onClick={() => picker.pick('profile')}>
                {profile.hasPicture ? 'Change photo' : 'Upload photo'}
              </button>
              {profile.hasPicture && (
                <button
                  type="button"
                  className={`btn-link ${pictureStyles.linkButton} ${pictureStyles.linkDanger}`}
                  onClick={profile.remove}
                  data-testid="user-form-profile-remove">
                  Remove
                </button>
              )}
            </span>
          )}
        </div>
      </div>

      {picker.elements}
      {/* {viewer} VIEW */}
    </div>
  );
};

export default UserPictureFields;
