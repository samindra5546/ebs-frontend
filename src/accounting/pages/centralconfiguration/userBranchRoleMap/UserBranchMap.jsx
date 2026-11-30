// --- third-party packages ---
import React, { useEffect, useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Table } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { MdAddCircle } from 'react-icons/md';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import usePost from '@accounting/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- other modules ---
import { USER_BRANCH_PATH } from '@/security/helpers/pathName';

// --- local ---
import UserBranchRoleMap, { initialMapping } from './UserBranchRoleMap';
import { userBranchRoleSchema } from './userBranchRoleValidation';

const UserBranchMap = () => {
  const { CONFIG_TITLE_TXT, USER_BRANCH_MAPPING } = BREADCRUMB_TEXT.config;

  const navigate = useNavigate();
  const { state } = useLocation();
  // The user being edited (`/user-branch/:id`); undefined on the create
  // route. It used to be "the second URL segment", which on create is the
  // word `mapping`, so the create screen behaved as an edit.
  const { id: selectedId } = useParams();

  const editData = useMemo(() => {
    if (!selectedId || isEmptyObject(state?.user)) return null;

    return {
      userRow: [
        {
          emailId: state.user.userEmail,
          userId: state.user.userId,
          // A user with no branch yet still gets one empty row: the user,
          // email and "+" (map) cells live on the first row, so an empty
          // list rendered nothing and left no way to add a mapping.
          userMap:
            state.user.userBranches?.length > 0
              ? state.user.userBranches.map((br) => ({
                  branchId: br?.branchId,
                  isDefault: !!br?.isDefault,
                  roleId: br?.roleId,
                  userBranchId: br?.id
                }))
              : [{ ...initialMapping }]
        }
      ]
    };
  }, [selectedId, state]);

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
    getValues,
    clearErrors
  } = useForm({
    resolver: yupResolver(userBranchRoleSchema),
    defaultValues: {
      ...initialValues,
      deletable: []
    }
  });

  const {
    fields: userRows,
    append: appendUser,
    remove: removeUser
  } = useFieldArray({
    control,
    name: 'userRow'
  });

  useEffect(() => {
    if (!isEmptyObject(editData)) {
      reset(editData);
    }
  }, [editData, reset]);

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
          userBranchId: map?.userBranchId || null, // or existing ID if editing
          userId: userRow.userId,
          roleId: map.roleId,
          branchId: map.branchId,
          isDefault: !!map.isDefault
        });
      });
    });

    const finalData = { addOrUpdate };
    return finalData;
  };

  // Back to the list as it was left (page, size, filters - handed over in
  // `listSearch`), with the edited user highlighted.
  const goBack = () =>
    navigate(
      { pathname: `/${USER_BRANCH_PATH}`, search: state?.listSearch ?? '' },
      { state: selectedId ? { tableHighLightId: selectedId } : null }
    );

  const onSuccess = (message) => {
    notifySuccess(message);
    goBack();
  };

  const { mutate, isLoading } = usePost(API.BRANCH_USER_ROLE, onSuccess);

  const submitMap = (data) => {
    const formPayload = prepareFormData(data) ?? {};
    mutate([{ ...formPayload, deletable: data.deletable || [] }]);
  };

  const isButtonDisabled = userRows.length >= existingMapping[0]['userLength'];

  return (
    <>
      <AccPageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={USER_BRANCH_MAPPING}
        isBack
        isBackCallback={goBack}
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
                    getValues={getValues}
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
                  disabled={isLoading}
                  onClick={handleFormReset}>
                  {selectedId ? 'Reset' : 'Clear'}
                </Button>

                <Button type="submit" variant="primary" disabled={isLoading}>
                  {'Submit'}
                </Button>
              </div>

              {!selectedId && (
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
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default UserBranchMap;
