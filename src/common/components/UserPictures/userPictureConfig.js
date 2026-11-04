/**
 * A user's profile picture and cover photo. The admin Users form crops to
 * these shapes and every display (landing page welcome, /user-profile header)
 * frames to the same aspect, so what the admin positioned is what people see.
 *
 * Output is a fixed-size JPEG drawn from the crop, whatever the source: the
 * upload stays small, and the backend only ever receives the final framing.
 */
export const USER_PICTURE = {
  profile: {
    kind: 'profile',
    label: 'profile picture',
    title: 'Profile picture',
    aspect: 1,
    round: true,
    outputWidth: 400,
    outputHeight: 400,
    fileName: 'profile-picture.jpg'
  },
  cover: {
    kind: 'cover',
    label: 'cover photo',
    title: 'Cover photo',
    // A short banner (user, 2026-11-04: 4:1 shown in full was too tall for the
    // screen). Every display frames to this exact aspect, so it is also what
    // the profile header and landing welcome look like on a desktop.
    aspect: 8,
    round: false,
    // Wide enough for a full-width band on a 1920px screen.
    outputWidth: 2400,
    outputHeight: 300,
    fileName: 'cover-picture.jpg'
  }
};

export const PICTURE_ACCEPT = 'image/jpeg,image/png,image/webp';
const ACCEPTED_TYPES = new Set(PICTURE_ACCEPT.split(','));

// Limit on the file the user PICKS (a phone photo); what is uploaded is the
// cropped output, a fraction of this.
export const MAX_SOURCE_SIZE_MB = 10;

/** Why a picked file cannot be cropped, or null when it can. */
export const validatePictureFile = (file) => {
  if (!file) return 'No file was selected.';
  if (!ACCEPTED_TYPES.has(file.type)) {
    return 'Choose a JPG, PNG or WEBP image.';
  }
  if (file.size > MAX_SOURCE_SIZE_MB * 1024 * 1024) {
    return `The image must be ${MAX_SOURCE_SIZE_MB} MB or smaller.`;
  }
  return null;
};

/**
 * Storage key of `profileImage` / `coverImage` from GetUserInfobyToken and
 * User/Get - a file record `{ id, filePath, fileName, size }` in the PRIVATE
 * bucket, like the company logo - or null when there is none. Not a link: load
 * it with `useUserImageSrc`, which downloads it with the token.
 */
export const userImageKey = (record) => {
  const key = typeof record === 'string' ? record : record?.filePath;
  return typeof key === 'string' && key.trim() ? key.trim() : null;
};
