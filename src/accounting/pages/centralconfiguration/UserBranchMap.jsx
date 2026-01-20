import React from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Button, Table } from 'react-bootstrap';
import CommonTooltip from '../../components/common/CommonTooltip';
import { MdAddCircle } from 'react-icons/md';
import UserBranchRoleMap, { initialMapping } from './UserBranchRoleMap';
import {
  checkForConfirmation,
  toPositiveIntOrNull
} from '../../utils/other-text';
import { notifyError } from '../../utils/customToast';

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

  const isButtonDisabled =
    userRows.length >= existingMapping[0]['userLength']?.length;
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
                  onClick={handleFormReset}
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
                    disabled={isButtonDisabled}
                    onClick={() => {
                      // if (userRows.length >= 50) return;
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

