import React, { useMemo } from 'react';
import CommonTooltip from '../../components/common/CommonTooltip';
import { Button } from 'react-bootstrap';
import { MdAddCircle, MdDelete, MdRemoveCircle } from 'react-icons/md';
import { useFieldArray } from 'react-hook-form';
import CommonInputFields from '../../components/common/CommonInputFields';
import { useQuery } from '@tanstack/react-query';
import encryptedSecurityAPI from '../../../security/helpers/encryptedSecurityAPI';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';

export const initialMapping = {
  branchId: null,
  isDefault: false,
  roleId: null
};

const UserBranchRoleMap = ({
  userIndex,
  userRows,
  removeUser,
  control,
  errors,
  setValue
}) => {
  const rowIndexKey = `userRow.${userIndex}`;
  const mapIndex = `${rowIndexKey}.userMap`;

  const { fields, append, remove } = useFieldArray({
    control,
    name: mapIndex
  });

  const { isLoading: userLoading, data: { data: allUsers = [] } = {} } = useGET(
    API.GetDropdownForUsers
  );

  const {
    data: { data: allBranches = [] } = {},
    loading: loadingUserBranches
  } = useGET(`${API.BranchByCompany}`);

  const { isLoading: roleLoading, data: { data: response = {} } = {} } =
    useQuery(['accounting_DropdownForRoles'], () =>
      encryptedSecurityAPI(`/api/Role/DropdownForRoles`)
    );
  const parsed = typeof response === 'string' ? JSON.parse(response) : response;
  const allRoles = parsed?.data ?? [];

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
    setValue(`${rowIndexKey}.userLength`, allUsers?.slice(0, 5));
  };

  return (
    <>
      {fields.map((userBranchRole, index) => (
        <tr key={userBranchRole.id}>
          {/* ---- user and email ---- */}
          {index === 0 && (
            <>
              <td rowSpan={fields.length}>
                <CommonInputFields
                  errors={errors}
                  type={'searchableDropdown'}
                  name={`${rowIndexKey}.userId`}
                  options={allUsers}
                  isLoading={userLoading}
                  control={control}
                  noBottomMargin
                  nestedData
                  onChangeHandler={handleUserSelection}
                />
              </td>

              <td rowSpan={fields.length}>
                <CommonInputFields
                  type={'text'}
                  name={`${rowIndexKey}.emailId`}
                  placeholder={'Select User'}
                  control={control}
                  disabled
                  noBottomMargin
                />
              </td>
            </>
          )}

          {mapFields.map((field, fieldIndex) => (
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
                  options: field?.options,
                  isLoading: field?.isLoading
                })}
              />
            </td>
          ))}

          <td>
            <div className="text-center" style={{ minWidth: '3.5rem' }}>
              <CommonTooltip text={'Remove'}>
                <Button
                  type="button"
                  className="p-0"
                  variant="none"
                  onClick={() =>
                    index > 0 && remove(`${rowIndexKey}.${index}`)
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

                <CommonTooltip text="User" placement="top">
                  <Button
                    type="button"
                    className="px-1 py-0"
                    variant="outline-danger"
                    disabled={userRows?.length < 2}
                    onClick={() => removeUser(userIndex)}>
                    <MdDelete size={28} />
                  </Button>
                </CommonTooltip>
              </div>
            </td>
          )}
        </tr>
      ))}
    </>
  );
};

export default UserBranchRoleMap;

