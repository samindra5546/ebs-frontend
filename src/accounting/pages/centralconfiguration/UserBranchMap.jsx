import React from 'react';
import { useNavigate } from 'react-router-dom';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useFieldArray, useForm } from 'react-hook-form';
import { Button, Table } from 'react-bootstrap';
import CommonTooltip from '../../components/common/CommonTooltip';
import { MdAddCircle, MdDelete, MdRemoveCircle } from 'react-icons/md';
import UserBranchRoleMap, { initialMapping } from './UserBranchRoleMap';
import { toPositiveIntOrNull } from '../../utils/other-text';

const UserBranchMap = () => {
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
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isDirty, dirtyFields },
    trigger
  } = useForm({
    // resolver: yupResolver(singleVoucherValidation),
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

  const prepareFormData = (rawData = {}) => {
    const addOrUpdate = [];

    rawData.userRow.forEach((userRow) => {
      userRow.userMap.forEach((map) => {
        addOrUpdate.push({
          userBranchId: null, // or existing ID if editing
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

  const submitMap = (data) => {
    const formPayload = prepareFormData(data) ?? {};
    console.log(formPayload);
    console.log('--------------->');
    console.log(data);
  };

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
                  <th className="text-center">User</th>
                  <th className="text-center">Email</th>
                  <th className="text-center">Branch</th>
                  <th className="text-center">IsDefault</th>
                  <th className="text-center">Role</th>
                  <th className="text-center"></th>
                  <th className="text-center"></th>
                </tr>
              </thead>
              <tbody>
                {userRows?.map((user, userIndex) => (
                  <UserBranchRoleMap
                    key={userIndex}
                    userIndex={userIndex}
                    userRows={userRows}
                    removeUser={removeUser}
                    control={control}
                    errors={errors}
                    setValue={setValue}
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
                  // onClick={handleFormReset}
                  // disabled={journalSubmitLoading || attachmentLoading}
                >
                  {'Clear'}
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  // disabled={journalSubmitLoading || attachmentLoading}
                >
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
                    onClick={() => {
                      if (userRows.length >= 50) return;
                      appendUser(branchRoleMap);
                    }}
                    // disabled={journalSubmitLoading || attachmentLoading}
                  >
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

