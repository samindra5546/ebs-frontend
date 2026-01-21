import React from 'react';
import AccPageTitle from '../../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Button, Table } from 'react-bootstrap';
import CommonTooltip from '../../../components/common/CommonTooltip';
import { MdAddCircle } from 'react-icons/md';
import UserBranchRoleMap, { initialMapping } from './UserBranchRoleMap';
import {
  checkForConfirmation,
  toPositiveIntOrNull
} from '../../../utils/other-text';
import { notifyError, notifySuccess } from '../../../utils/customToast';
import { yupResolver } from '@hookform/resolvers/yup';
import { userBranchRoleSchema } from './userBranchRoleValidation';
import { API } from '../../../api/endpoints';
import usePost from '../../../hooks/use-post.hook';
import { useNavigate } from 'react-router-dom';

const UserBranchMap = () => {
  const navigate = useNavigate();
  const { CONFIG_TITLE_TXT, USER_BRANCH_MAPPING } = BREADCRUMB_TEXT.config;

  const branchRoleMap = {
    userMap: [initialMapping]
  };

  const initialValues = {
    userRow: [branchRoleMap]
  };

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },

    clearErrors
  } = useForm({
    resolver: yupResolver(userBranchRoleSchema),
    defaultValues: initialValues
  });

  const {
    fields: userRows,
    append: appendUser,
    remove: removeUser
  } = useFieldArray({
    control,
    name: 'userRow'
  });

  const handleFormReset = async () => {
    if (userRows?.length > 1) {
      const confirmation = await checkForConfirmation({
        msg: `Do you really want to clear all ${userRows.length} entries?`,
        isWarning: true
      });

      if (confirmation) reset();
    } else reset();
  };

  const existingMapping = useWatch({ control, name: 'userRow' });

  const prepareFormData = (rawData = {}) => {
    const addOrUpdate = [];

    rawData.userRow.forEach((userRow) => {
      userRow.userMap.forEach((map) => {
        addOrUpdate.push({
          userBranchId: 0, // or existing ID if editing
          userId: toPositiveIntOrNull(userRow.userId),
          roleId: toPositiveIntOrNull(map.roleId),
          branchId: toPositiveIntOrNull(map.branchId),
          isDefault: !!map.isDefault
        });
      });
    });

    const finalData = { addOrUpdate };
    return finalData;
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    navigate(-1);
  };

  const { mutate } = usePost(API.BRANCH_USER_ROLE, onSuccess);

  const submitMap = (data) => {
    const formPayload = prepareFormData(data) ?? {};
    mutate([{ ...formPayload, deletable: [] }]);
  };

  const isButtonDisabled = userRows.length >= existingMapping[0]['userLength'];

  return (
    <>
      <AccPageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={USER_BRANCH_MAPPING}
        isBack
      />
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit(submitMap)}>
            <Table responsive>
              <thead className="thead-primary">
                <tr>
                  <th className="text-center w-25">User</th>
                  <th className="text-center w-25">Email</th>
                  <th className="text-center w-25">Branch</th>
                  <th className="text-center">IsDefault</th>
                  <th className="text-center w-25">Role</th>
                  <th className="text-center"></th>
                  <th className="text-center"></th>
                </tr>
              </thead>
              <tbody>
                {userRows?.map((user, userIndex) => (
                  <UserBranchRoleMap
                    key={user.id}
                    userId={user.id}
                    userIndex={userIndex}
                    userRows={userRows}
                    removeUser={removeUser}
                    control={control}
                    errors={errors}
                    setValue={setValue}
                    clearErrors={clearErrors}
                  />
                ))}
              </tbody>
            </Table>

            <div className="d-flex">
              <div
                className="d-flex align-items-center justify-content-end p-2 gap-3"
                style={{ width: '55%' }}>
                <Button
                  type="button"
                  variant="danger"
                  onClick={handleFormReset}>
                  {'Clear'}
                </Button>

                <Button type="submit" variant="primary">
                  {'Submit'}
                </Button>
              </div>

              <div
                className="d-flex align-items-center justify-content-end pe-3"
                style={{ width: '45%' }}>
                <CommonTooltip text={'User'} placement={'top'}>
                  <Button
                    type="button"
                    className="p-0"
                    variant="none"
                    disabled={isButtonDisabled}
                    onClick={() => {
                      if (!existingMapping[0]['userId']) {
                        notifyError('Please select user first');
                        return;
                      }
                      appendUser(branchRoleMap);
                    }}>
                    <MdAddCircle
                      size={36}
                      style={{
                        color: 'green'
                      }}
                    />
                  </Button>
                </CommonTooltip>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default UserBranchMap;

