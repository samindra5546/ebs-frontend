import React from 'react';
import { useNavigate } from 'react-router-dom';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useFieldArray, useForm } from 'react-hook-form';
import { Button, Table } from 'react-bootstrap';
import CommonTooltip from '../../components/common/CommonTooltip';
import { MdAddCircle, MdDelete, MdRemoveCircle } from 'react-icons/md';

const UserBranchMap = () => {
  const { CONFIG_TITLE_TXT, USER_BRANCH_MAPPING } = BREADCRUMB_TEXT.config;

  const branchRoleMap = {
    userMap: [{ email: null, roleId: null, branchId: null, isDefault: false }]
  };

  const initialValues = {
    userBranchRoleMap: {
      userId: null,
      userRow: [branchRoleMap]
    }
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

  const submitMap = (data) => {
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
                  <tr key={userIndex}>
                    <td>User dropdown {userIndex + 1}</td>
                    <td>User email</td>
                    <td>Branch dropdown</td>
                    <td>Yes</td>
                    <td>Role dropdown</td>
                    <td>
                      <div
                        className="text-center"
                        style={{
                          minWidth: '3.5rem'
                        }}>
                        <CommonTooltip text={'Remove'}>
                          <Button
                            type="button"
                            className="p-0"
                            variant="none"
                            onClick={() =>
                              userIndex > 0 && removeUser(userIndex)
                            }>
                            <MdRemoveCircle
                              style={{
                                width: '2rem',
                                height: '2rem',
                                color: userRows?.length < 2 ? 'gray' : 'red'
                              }}
                            />
                          </Button>
                        </CommonTooltip>
                      </div>
                    </td>
                    <td>
                      <div
                        className="text-center"
                        style={{
                          minWidth: '3.5rem'
                        }}>
                        <CommonTooltip text="User" placement="top" show>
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
                  </tr>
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

