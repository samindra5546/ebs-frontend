import React, { useState } from 'react';
import { MdModeEditOutline, MdDelete, MdClose } from 'react-icons/md';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';

import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Select from 'react-select';
import { useUserContext } from '../../../context/UserProvider';
import CommonModal from '../../components/common/CommonModal';
import * as yup from 'yup';

//Requisition
import RequisitionUseGet from '../../../requisition/hooks/useGet';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import useDelete from '../../hooks/use-delete';
import usePut from '../../hooks/use-put.hook';
import usePost from '../../hooks/use-post.hook';

import styles from '../chequeManagement/common.module.css';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

const UserBranch = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { USER_BRANCH_LIST, MOTHER_MENU } = BREADCRUMB_TEXT.config;
  const { userData } = useUserContext();

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    modalClose();
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  //Delete Map
  const userBranchDeleteEndpoint = API.DEL_USER_BRANCH_LIST;
  const { mutate: DeleteAccount } = useDelete(
    userBranchDeleteEndpoint,
    onSuccess
  );

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
    handleReset();
  };

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteAccount(id);
        }
      });
    }
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get user branch list
  const { data, isLoading, refetch } = useGET(
    API.USER_BRANCH_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission ? true : false
  );

  // Get all branch dropdown list
  const { data: branchDropdown } = useGET(
    `${API.GetBranchesByCompanyId}?includeHeadOffice=true&IsActive=true`
  );
  const branches = branchDropdown?.data;

  // Get all user dropdown list
  const { data: userDropdown } = RequisitionUseGet({
    apiEndpoint: API.GetDropdownForUsers
  });

  const users = userDropdown?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.email}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  const UserBranchUpdateMapSchema = yup
    .object({
      userId: yup.string().trim().required('User is required'),
      branchId: yup.string().trim().required('Branch is required')
    })
    .required();

  const userSchema = yup.object().shape({
    value: yup.number().min(1).required('Please select user')
  });

  const UserBranchMapSchema = yup
    .object({
      userId: yup
        .array()
        .of(userSchema)
        .min(1, 'At least one User is required')
        .required('User is required'),
      branchId: yup.string().trim().required('Branch is required')
    })
    .required();

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(UserBranchMapSchema)
  });

  const handleReset = () => {
    reset({ userId: null });
  };

  //Create Bank
  const addEndPint = API.ADD_USER_BRANCH_LIST;
  const { mutate: CreateMap, isLoading: mapCreationInProgress } = usePost(
    addEndPint,
    onSuccess
  );

  //Update Map
  const mapUpdateEndpoint = API.UPDATE_USER_BRANCH_LIST;
  const { mutate: UpdateMap, isLoading: updateMapInProgress } = usePut(
    mapUpdateEndpoint,
    onSuccess
  );

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      UpdateMap(data);
    } else {
      const payload = data?.userId?.map((user) => ({
        branchId: parseInt(data?.branchId),
        userId: parseInt(user?.id)
      }));

      CreateMap(payload);
    }
  };

  const {
    handleSubmit: submitUpdate,
    control: updateControl,
    setValue: updateSetVal,
    formState: { errors: updateError }
  } = useForm({
    resolver: yupResolver(UserBranchUpdateMapSchema)
  });

  const handleEdit = (data) => {
    setEditableItem({
      userId: data?.userId,
      branchId: data?.branchId,
      id: data?.id
    });
    updateSetVal('userId', data?.userId);
    updateSetVal('branchId', data?.branchId);
    setIsUpdating(true);
  };

  const headings = [
    { label: 'User Name', className: '', key: 'userName' },
    { label: 'User Email', className: '', key: 'userEmail' },
    { label: 'Branch Name', className: '', key: 'branchName' }
  ];

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const searchFields = [
    {
      label: 'Branch Name',
      placeholder: 'Choose a Branch',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'BranchId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK,
      options: branches,
      isSearchable: true
    },
    {
      label: 'User Name',
      placeholder: 'Enter User',
      dataLabel: 'label',
      dataValue: 'value',
      name: 'UserId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK_BRANCH,
      options: users,
      isSearchable: true
    }
  ];

  return (
    <>
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={USER_BRANCH_LIST} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={USER_BRANCH_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={isAdd}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              // enableExport={hasDownloadPermission}
            />

            {/*...................... Modal for Create Form ......................*/}
            {isAdd && hasAddPermission && (
              <CommonModal show={true} size={'lg'}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Add Map for User & Branch</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="row p-0 m-0">
                      <div className="col-xs-12">
                        <div className="">
                          <div className="form-group mb-2 row">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-branchId">
                              Select Branch
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-12">
                              <Controller
                                control={control}
                                name="branchId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedBankBranch = branches?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-branchId"
                                      options={branches}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedBankBranch ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select a Branch"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.branchId?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="form-group row mb-3">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-userId">
                              Select Users
                              <span className="text-danger">&nbsp;*</span>
                            </label>

                            <div className="col-lg-12">
                              <Controller
                                className="form-control"
                                style={{
                                  border: '1px solid #FFFFFF'
                                }}
                                name="userId"
                                control={control}
                                render={({ field }) => (
                                  <Select
                                    className="fs-5"
                                    placeholder={`Select Users`}
                                    closeMenuOnSelect={false}
                                    isMulti={true}
                                    options={users}
                                    {...field}
                                  />
                                )}
                              />
                              {errors?.['userId'] && (
                                <p className="text-danger m-0">
                                  Please Select At Least One User
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="d-flex justify-content-end gap-3 mt-4">
                            <button
                              type="button"
                              className="btn btn-danger"
                              onClick={handleReset}
                              disabled={mapCreationInProgress}>
                              Reset
                            </button>

                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={mapCreationInProgress}>
                              Save
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </CommonModal>
            )}

            {/*...................... Modal for Update Form ......................*/}
            {isUpdating && hasUpdatePermission && (
              <CommonModal show={true} size={'lg'}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Update Map for User & Branch</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={submitUpdate(onSubmit)}>
                    <div className="row p-0 m-0">
                      <div className="col-xs-12">
                        <div className="">
                          <div className="form-group mb-2 row">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-branchId">
                              Select Branch
                              <span className="text-danger">&nbsp;*</span>
                            </label>

                            <div className="col-lg-12">
                              <Controller
                                control={updateControl}
                                name="branchId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedBankBranch = branches?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-branchId"
                                      options={branches}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedBankBranch ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select a Branch"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {updateError && (
                                <p className="text-danger m-0">
                                  {updateError.branchId?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="form-group mb-2 row">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-userId">
                              Select User
                              <span className="text-danger">&nbsp;*</span>
                            </label>

                            <div className="col-lg-12">
                              <Controller
                                control={updateControl}
                                name="userId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedUser = users?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-userId"
                                      options={users}
                                      getOptionLabel={(option) => option?.label}
                                      getOptionValue={(option) => option?.value}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedUser ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select a Branch"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {updateError && (
                                <p className="text-danger m-0">
                                  {updateError.userId?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="d-flex justify-content-end gap-3 mt-4">
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateMapInProgress}>
                              Update
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </CommonModal>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  isActionSticky
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserBranch;

