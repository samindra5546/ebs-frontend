// --- third-party packages ---
import React, { Fragment, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from 'react-bootstrap';
import { useFieldArray, useWatch } from 'react-hook-form';
import { MdAddCircle, MdDelete, MdRemoveCircle } from 'react-icons/md';
import { useParams } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useGET from '@accounting/hooks/use-get.hook';

// --- other modules ---
import encryptedSecurityAPI from '@/security/helpers/encryptedSecurityAPI';

export const initialMapping = {
  userBranchId: null,
  branchId: null,
  isDefault: false,
  roleId: null
};

const UserBranchRoleMap = ({
  userIndex,
  userId,
  userRows,
  removeUser,
  control,
  errors,
  setValue,
  clearErrors,
  getValues
}) => {
  // The edited user's id (a GUID); undefined on the create route. Was
  // toPositiveIntOrNull(second URL segment), which is null for any GUID, so
  // on edit the user stayed changeable and the remove-user button showed.
  const { id: selectedId } = useParams();

  const rowIndexKey = `userRow.${userIndex}`;
  const mapIndex = `${rowIndexKey}.userMap`;

  const { fields, append, remove } = useFieldArray({
    control,
    name: mapIndex
  });

  const existingUserMap = useWatch({ control, name: 'userRow' }) || [];
  const existingBranchRoleMap = useWatch({ control, name: mapIndex });

  //#region
  const { isLoading: userLoading, data: { data: allUsers = [] } = {} } = useGET(
    API.GetDropdownForUsers
  );

  const selectedUserIds = useMemo(
    () => existingUserMap?.map((f) => f.userId).filter(Boolean) || [],
    [existingUserMap]
  );

  const selectedBranchIds = useMemo(
    () => existingBranchRoleMap?.map((f) => f.branchId).filter(Boolean) || [],
    [existingBranchRoleMap]
  );

  const userOptions = useMemo(
    () =>
      allUsers.map((user) => ({
        ...user,
        disabled:
          selectedUserIds.includes(user.id) &&
          user.id !== existingUserMap[userIndex]?.userId
      })),
    [allUsers, selectedUserIds, existingUserMap, userIndex]
  );

  const {
    data: { data: allBranches = [] } = {},
    loading: loadingUserBranches
  } = useGET(
    `${API.DropdownForBranch}?includeInactive=true&includeConsolidate=true&includeHeadOffice=true`
  );

  const { isLoading: roleLoading, data: { data: response = {} } = {} } =
    useQuery(['accounting_DropdownForRoles'], () =>
      encryptedSecurityAPI(`/api/Role/DropdownForRoles`)
    );
  const parsed = typeof response === 'string' ? JSON.parse(response) : response;
  const allRoles = parsed?.data ?? [];

  //#endregion

  const mapFields = useMemo(
    () => [
      {
        name: `branchId`,
        type: 'searchableDropdown',
        options: allBranches,
        isLoading: loadingUserBranches
      },
      {
        name: `isDefault`,
        type: 'checkbox'
      },
      {
        name: `roleId`,
        type: 'searchableDropdown',
        options: allRoles,
        isLoading: roleLoading
      }
    ],
    [allBranches, allRoles]
  );

  const namePropSetter = (name, index) => {
    return `${mapIndex}.${index}.${name}`;
  };

  const handleUserSelection = (option) => {
    setValue(`${rowIndexKey}.emailId`, option?.code ?? '');
    setValue(`${rowIndexKey}.userLength`, allUsers?.length);
    clearErrors(`${rowIndexKey}.emailId`);
  };

  const handleIsDefaultChange = (rowIndex) => {
    const updated = existingBranchRoleMap.map((row, idx) => ({
      ...row,
      isDefault: idx === rowIndex
    }));
    setValue(mapIndex, updated);
    clearErrors(mapIndex);
  };

  const userError = errors?.userRow?.[userIndex];

  const handleRemove = (index, userBranchRole) => {
    if (userBranchRole?.userBranchId) {
      const existing = getValues('deletable') || [];
      setValue('deletable', [...existing, userBranchRole.userBranchId]);
    }
    remove(index);
  };

  return (
    <>
      {fields.map((userBranchRole, index) => (
        <Fragment key={userBranchRole.id}>
          <tr>
            {/* ---- user and email ---- */}
            {index === 0 && (
              <>
                <td rowSpan={fields.length}>
                  <CommonInputFields
                    errors={errors}
                    type={'searchableDropdown'}
                    name={`${rowIndexKey}.userId`}
                    options={userOptions}
                    isLoading={userLoading}
                    control={control}
                    noBottomMargin
                    nestedData
                    onChangeHandler={handleUserSelection}
                    isClearable
                    readOnly={!!selectedId}
                  />
                </td>

                <td rowSpan={fields.length}>
                  <CommonInputFields
                    type={'text'}
                    name={`${rowIndexKey}.emailId`}
                    placeholder={'Select User'}
                    control={control}
                    errors={errors}
                    nestedData
                    disabled
                    noBottomMargin
                  />
                </td>
              </>
            )}

            {mapFields.map((field, fieldIndex) => {
              let options = field.options;

              if (field.name === 'branchId') {
                options = allBranches.map((branch) => ({
                  ...branch,
                  disabled:
                    selectedBranchIds.includes(branch.id) &&
                    branch.id !== existingBranchRoleMap[index]?.branchId
                }));
              }

              return (
                <td key={fieldIndex}>
                  <CommonInputFields
                    type={field?.type}
                    name={namePropSetter(field?.name, index)}
                    control={control}
                    errors={errors}
                    noBottomMargin
                    nestedData
                    style={{ textAlign: 'center' }}
                    {...(field?.type === 'searchableDropdown' && {
                      options,
                      isLoading: field?.isLoading,
                      isClearable: true
                    })}
                    {...(field?.type === 'checkbox' && {
                      onChange: () => handleIsDefaultChange(index)
                    })}
                  />
                </td>
              );
            })}

            <td>
              <div className="text-center" style={{ minWidth: '3.5rem' }}>
                <CommonTooltip text={'Remove'}>
                  <Button
                    type="button"
                    className="p-0"
                    variant="none"
                    onClick={() =>
                      fields?.length > 1 && handleRemove(index, userBranchRole)
                    }>
                    <MdRemoveCircle
                      style={{
                        width: '2rem',
                        height: '2rem',
                        color: fields?.length < 2 ? 'gray' : 'red'
                      }}
                    />
                  </Button>
                </CommonTooltip>
              </div>
            </td>

            {/* ---- action button ---- */}
            {index === 0 && (
              <td rowSpan={fields.length}>
                <div className="d-flex gap-3 align-items-center justify-content-center">
                  <CommonTooltip text="Map" placement="top">
                    <Button
                      type="button"
                      className="p-0"
                      variant="none"
                      disabled={fields.length === allBranches?.length}
                      onClick={() => append(initialMapping)}>
                      <MdAddCircle size={28} style={{ color: 'green' }} />
                    </Button>
                  </CommonTooltip>

                  {!selectedId && (
                    <CommonTooltip text="User" placement="top">
                      <Button
                        type="button"
                        className="px-1 py-0"
                        variant="outline-danger"
                        disabled={userRows?.length < 2}
                        onClick={() => {
                          const idxToRemove = userRows.findIndex(
                            (u) => u.id === userId
                          );
                          if (idxToRemove >= 0) removeUser(idxToRemove);
                        }}>
                        <MdDelete size={28} />
                      </Button>
                    </CommonTooltip>
                  )}
                </div>
              </td>
            )}
          </tr>

          {index === fields.length - 1 && userError?.userMap?.message && (
            <tr>
              <td colSpan={7}>
                <span className="text-danger d-block text-center">
                  {userError.userMap.message}
                </span>
              </td>
            </tr>
          )}
        </Fragment>
      ))}
    </>
  );
};

export default UserBranchRoleMap;
