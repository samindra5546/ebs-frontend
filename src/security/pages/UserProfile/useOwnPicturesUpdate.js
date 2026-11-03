// --- third-party packages ---
import { useState } from 'react';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import securityAPI from '../../helpers/securityAPI';
import toUserFormData from '../../helpers/userFormData';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';

const READ_FAILED =
  'Your account details could not be read, so nothing was saved.';

/**
 * Saves the signed-in user's OWN profile picture / cover photo from
 * /user-profile (user decision 2026-11-03).
 *
 * The auth service has no self-service endpoint, so this goes through the
 * admin PUT /api/User/Update, which needs UserName, Email, RoleId and
 * IsActive on every call. To change ONLY the pictures, the saved record is
 * re-read (User/Get, the same source the admin edit form fills from) right
 * before each save and sent back exactly as stored. If it cannot be read, or
 * lacks a field, nothing is sent - a guessed IsActive could deactivate the
 * user, a guessed RoleId could change their role.
 *
 * `changes`: one of { profilePicture: File } / { coverPicture: File } /
 * { removeProfilePicture: true } / { removeCoverPicture: true }.
 * Resolves true once saved and the user info has been reloaded.
 */
const useOwnPicturesUpdate = () => {
  const { userData, userRefetch } = useUserContext() ?? {};
  const [isSaving, setIsSaving] = useState(false);
  const { mutateAsync: updateUser } = useSecurityUpdate({
    endpoint: '/api/User/Update',
    isMultiPart: true
  });

  const savePictures = async (changes) => {
    const userId = userData?.id;
    if (!userId || isSaving) return false;
    setIsSaving(true);
    try {
      let saved;
      try {
        ({ data: { data: saved } = {} } = await securityAPI.get(
          `/api/User/Get/${userId}`
        ));
      } catch (error) {
        notifyError(error?.response?.data?.message || READ_FAILED);
        return false;
      }

      // The token's copy is a fallback for the plain fields only (a user who
      // can open this page is active); the role always comes from the record.
      const userName = saved?.userName ?? userData?.userName;
      const email = saved?.email ?? userData?.email;
      const isActive = saved?.isActive ?? userData?.isActive;
      const isSameUser =
        String(saved?.id ?? '').toLowerCase() === String(userId).toLowerCase();
      if (!isSameUser || !userName || !email || typeof isActive !== 'boolean') {
        notifyError(READ_FAILED);
        return false;
      }

      try {
        // The toast (success / backend error) comes from the update hook.
        await updateUser(
          toUserFormData(
            { userName, email, roleId: saved.roleId, isActive, ...changes },
            userId
          )
        );
      } catch {
        return false;
      }
      await userRefetch?.();
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  return { savePictures, isSaving };
};

export default useOwnPicturesUpdate;
