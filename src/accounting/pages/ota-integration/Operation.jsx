import React, { useState } from 'react';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CommonModal from '../../components/common/CommonModal';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useIsSearching from '../../hooks/useIsSearching';
import useDelete from '../../hooks/use-delete';
import usePost from '../../hooks/use-post.hook';
import useGET from '../../hooks/use-get.hook';
import usePut from '../../hooks/use-put.hook';

import styles from '../chequeManagement/common.module.css';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

const Operation = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const operationAddSchema = yup
    .object({
      operationName: yup.string().trim().required('Operation name is required'),
      operationCode: yup.string().trim().required('Operation code is required'),
      serviceId: yup.string().trim().required('Service name is required')
    })
    .required();

  const { OPERATION, INTEGRATION_TITLE_TXT, OPERATION_LIST } =
    BREADCRUMB_TEXT.otaIntegration;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const ServiceDropDown = [
    {
      name: 'Flight',
      id: 1
    },
    {
      name: 'Tour',
      id: 2
    },
    {
      name: 'Visa',
      id: 3
    },
    {
      name: 'TravelInsurance',
      id: 4
    },
    {
      name: 'GroupFare',
      id: 5
    },
    {
      name: 'MeetAndGreet',
      id: 6
    },
    {
      name: 'Hotel',
      id: 7
    },
    {
      name: 'Umrah',
      id: 8
    },
    {
      name: 'CashOnDelivery',
      id: 9
    }
  ];

  const headings = [
    { label: 'Operation Name', className: '', key: 'operationName' },
    { label: 'Operation Code', className: '', key: 'operationCode' },
    { label: 'Service Name', className: '', key: 'serviceName' }
  ];

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  const {
    register,
    handleSubmit,
    reset,
    // control,
    setValue,
    // clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(operationAddSchema),
    values: {
      operationName: editableItem?.operationName,
      operationCode: editableItem?.operationCode,
      serviceId: editableItem?.serviceId
    }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Create Operation
  const addOpsEndPint = API.ADD_OPERATION;
  const { mutate: AddOperation, isLoading: addOperationInProgress } = usePost(
    addOpsEndPint,
    onSuccess
  );

  //Update Operation
  const opsUpdateEndpoint = API.UPDATE_OPERATION;
  const { mutate: UpdateOperation, isLoading: updateOperationInProgress } =
    usePut(opsUpdateEndpoint, onSuccess);

  //Delete Operation
  const opsDeleteEndpoint = API.DEL_OPERATION;
  const { mutate, isLoading: Loading } = useDelete(
    opsDeleteEndpoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          mutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      UpdateOperation(data);
    } else {
      AddOperation(data);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('operationName', editableItem?.operationName);
      setValue('serviceId', editableItem?.serviceId);
    } else {
      reset();
    }
  };

  const handleKeyPress = (event) => {
    const inputChar = String.fromCharCode(event.charCode);
    const regex = /^[A-Za-z\s]+$/; // Allow letters (A-Z, a-z) and space

    if (!regex.test(inputChar)) {
      event.preventDefault(); // Prevent input of other characters
    }
  };

  const searchFields = [
    {
      label: 'Operation Name',
      name: 'operationName',
      type: 'text',
      placeholder: 'Enter Operation Name'
    },
    {
      label: 'Operation Code',
      name: 'operationCode',
      type: 'text',
      placeholder: 'Enter Operation Code'
    },
    {
      label: 'Service Name',
      name: 'serviceId',
      type: 'dropdown',
      placeholder: 'Enter Service Name',
      options: ServiceDropDown,
      dataLabel: 'name',
      dataValue: 'id'
    }
  ];

  //actions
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

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all operation list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.OPERATION_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu={OPERATION} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={OPERATION_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              // enableExport={hasDownloadPermission}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{`${isUpdating ? 'Update' : 'Add'} Operation Info`}</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-operationName">
                          Operation Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-operationName"
                            name="val-operationName"
                            placeholder="New Operation"
                            {...register('operationName')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.operationName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-operationCode">
                          Operation Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-operationCode"
                            name="val-operationCode"
                            placeholder="Operation Code"
                            {...register('operationCode')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.operationCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-serviceId">
                          Service Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <select
                            className="form-select"
                            id="val-serviceId"
                            name="val-serviceId"
                            {...register('serviceId')}>
                            <option value={''} hidden>
                              Please Select A Service
                            </option>
                            {ServiceDropDown?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.serviceId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            addOperationInProgress || updateOperationInProgress
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            addOperationInProgress || updateOperationInProgress
                          }>
                          Save
                        </button>
                      </div>
                    </>{' '}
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

export default Operation;

