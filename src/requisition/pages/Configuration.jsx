import React, { useState } from 'react';
import { MdModeEditOutline, MdDelete, MdClose } from 'react-icons/md';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import {
  notifySuccess,
  notifyError
} from '../../flight/components/SharedLayouts/Toaster';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';

import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
import CommonTable from '../../accounting/components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Select from 'react-select';
import { useUserContext } from '../../context/UserProvider';
import CommonModal from '../../accounting/components/common/CommonModal';
import * as yup from 'yup';

//CRUD HOOKS
import { API } from '../api/endpoints';
import useGET from '../hooks/useGet';
import requisitionAPI from '../helpers/requisitionAPI';
import useIsSearching from '../../accounting/hooks/useIsSearching';

import styles from './common.module.css';
import useAccessPermission from '../../accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '../../constants/PermissionComponentCode';
import UnauthorizedError from '../../common/pages/Error/UnauthorizedError';

const Configuration = () => {
  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const { REQUISITION_TITLE__TXT, REQUISITION_CONFIG } = BREADCRUMB_TEXT;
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
  const deleteMap = async (id) => {
    try {
      const resp = await requisitionAPI.delete(`${API.DELETE_MAP}/${id}`);
      onSuccess(resp?.data?.message);
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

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
          deleteMap(id);
        }
      });
    }
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  const allCategories = [
    {
      name: 'Approver',
      id: 1
    },
    {
      name: 'NotifyTo',
      id: 2
    }
  ];

  // Get map list
  const { data, isLoading, refetch } = useGET({
    apiEndpoint:
      API.GET_ALL_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    queryParams: searchValues,
    isEnable: hasViewPermission
  });

  // Get all user dropdown list
  const { data: userDropdown } = useGET({
    apiEndpoint: API?.GET_USER_DROPDOWN__URL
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
      userType: yup.string().trim().required('Category is required')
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
      userType: yup.string().trim().required('Category is required')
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

  //Create Map
  const createMap = async (payload) => {
    try {
      const resp = await requisitionAPI.post(`${API.ADD_NEW_MAP}`, payload);
      onSuccess(resp?.data?.message);
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

  //Update Map
  const updateMap = async (payload) => {
    try {
      const resp = await requisitionAPI.put(`${API.UPDATE_MAP}`, payload);
      onSuccess(resp?.data?.message);
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      updateMap(data);
      console.log('update: ', data);
    } else {
      const payload = data?.userId?.map((user) => ({
        userType: parseInt(data?.userType),
        userId: parseInt(user?.id)
      }));
      createMap(payload);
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
      userType: data?.userType,
      id: data?.id
    });
    updateSetVal('userId', data?.userId);
    updateSetVal('userType', data?.userType);
    setIsUpdating(true);
  };

  const headings = [
    { label: 'User Name', className: '', key: 'userName' },
    { label: 'User Email', className: '', key: 'userEmail' },
    { label: 'Category', className: '', key: 'userTypeName' }
  ];

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const searchFields = [
    {
      label: 'Category',
      placeholder: 'Select Category',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'UserType',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK,
      options: allCategories
      //   isSearchable: true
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
      <PageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_CONFIG}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_CONFIG}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={isAdd}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {/*...................... Modal for Create Form ......................*/}
            {isAdd && hasAddPermission && (
              <CommonModal show={true} size={'lg'}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Add Map for Approver / Notification Receiver</h3>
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
                              htmlFor="val-userType">
                              Select Category
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-12">
                              <Controller
                                control={control}
                                name="userType"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedCategory = allCategories?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-userType"
                                      options={allCategories}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedCategory ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select a Category"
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
                                  {errors.userType?.message}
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
                              onClick={handleReset}>
                              Reset
                            </button>

                            <button type="submit" className="btn btn-success">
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
            {isUpdating && hasViewPermission && (
              <CommonModal show={true} size={'lg'}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Update Map for Approver / Notification Receiver</h3>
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
                              htmlFor="val-userType">
                              Select Category
                              <span className="text-danger">&nbsp;*</span>
                            </label>

                            <div className="col-lg-12">
                              <Controller
                                control={updateControl}
                                name="userType"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedCategory = allCategories?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-userType"
                                      options={allCategories}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedCategory ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select a Category"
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
                                  {updateError.userType?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="form-group mb-2 row">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-userId">
                              Select Users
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
                                      placeholder="Select a Users"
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
                              className="btn btn-success"
                              //   disabled={updateMapInProgress}
                            >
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

export default Configuration;

