/**
 * Body for User/Add and User/Update: multipart/form-data (they carry the
 * picture files), keyed by the DTO's own PascalCase names from swagger.
 * Shared by the admin Users form and the self-service picture edit on
 * /user-profile, so both send the same shape.
 *
 * `values`: userName, email, roleId, isActive, plus the optional
 * profilePicture / coverPicture (File) and removeProfilePicture /
 * removeCoverPicture (update only). No file and no remove flag keeps the
 * saved picture.
 */
const toUserFormData = (values, id) => {
  const form = new FormData();
  if (id) form.append('Id', id);
  form.append('UserName', values.userName);
  form.append('Email', values.email);
  // Role is optional on a multi-branch company: leaving the key out binds null.
  if (values.roleId) form.append('RoleId', values.roleId);
  form.append('IsActive', String(Boolean(values.isActive)));
  if (values.profilePicture) {
    form.append('ProfilePicture', values.profilePicture);
  }
  if (values.coverPicture) form.append('CoverPicture', values.coverPicture);
  if (id) {
    form.append(
      'RemoveProfilePicture',
      String(!values.profilePicture && Boolean(values.removeProfilePicture))
    );
    form.append(
      'RemoveCoverPicture',
      String(!values.coverPicture && Boolean(values.removeCoverPicture))
    );
  }
  return form;
};

export default toUserFormData;
