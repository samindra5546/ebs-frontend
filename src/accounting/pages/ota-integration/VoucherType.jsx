import React, { useState } from 'react';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CommonModal from '../../components/common/CommonModal';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
// import Select from 'react-select';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, Controller } from 'react-hook-form';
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
import AccReactSelectInputController from '../../components/common/FormController/AccReactSelectInputController';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

const VoucherType = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const voucherTypeAddSchema = yup
    .object({
      operationId: yup.string().trim().required('Operation name is required'),
      code: yup.string().trim().required('Code is required'),
      voucherName: yup.string().trim().required('Voucher name is required')
    })
    .required();

  const { VOUCHER_TYPE, INTEGRATION_TITLE_TXT, VOUCHER_TYPE_LIST } =
    BREADCRUMB_TEXT.otaIntegration;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const headings = [
    { label: 'Operation Name', className: '', key: 'operationName' },
    { label: 'Voucher Name', className: '', key: 'voucherName' },
    { label: 'Voucher Code', className: '', key: 'code' }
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
    control,
    setValue,
    // clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(voucherTypeAddSchema),
    values: {
      operationId: editableItem?.operationId,
      code: editableItem?.code,
      voucherName: editableItem?.voucherName
    }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Create Voucher Type
  const addVoucherEndPint = API.ADD_VOUCHER_TYPE;
  const { mutate: AddVoucher, isLoading: addVoucherInProgress } = usePost(
    addVoucherEndPint,
    onSuccess
  );

  //Update Voucher Type
  const voucherUpdateEndpoint = API.UPDATE_VOUCHER_TYPE;
  const { mutate: UpdateVoucher, isLoading: updateVoucherInProgress } = usePut(
    voucherUpdateEndpoint,
    onSuccess
  );

  //Delete Voucher Type
  const opsDeleteEndpoint = API.DEL_VOUCHER_TYPE;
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
      UpdateVoucher(data);
    } else {
      AddVoucher(data);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('operationId', editableItem?.operationId);
      setValue('code', editableItem?.code);
      setValue('voucherName', editableItem?.voucherName);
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
  // Get operation dropdown list
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  const searchFields = [
    {
      label: 'Operation Name',
      name: 'operationId',
      type: 'dropdown',
      placeholder: 'Select An Operation',
      dataLabel: 'name',
      dataValue: 'id',
      options: operationDropdownList?.data,
      isSearchable: true
    },
    {
      label: 'Voucher Name',
      name: 'voucherName',
      type: 'text',
      placeholder: 'Enter Voucher Name'
    },
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code'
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

  // Get all voucher type list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.VOUCHER_TYPE_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu={VOUCHER_TYPE} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={VOUCHER_TYPE_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{`${isUpdating ? 'Update' : 'Add'} Voucher Type`}</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      <div className="form-group mb-2 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-operationId">
                          Select Operation
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          {/* <Controller
                            control={control}
                            name="operationId"
                            defaultValue={null}
                            render={({ field: { onChange, value, ref } }) => {
                              const selectedBankBranch = OperationOptions?.find(
                                (e) => value === e?.id
                              );

                              return (
                                <Select
                                  inputRef={ref}
                                  inputId="val-operationId"
                                  options={OperationOptions}
                                  getOptionLabel={(option) => option?.name}
                                  getOptionValue={(option) => option?.id}
                                  onChange={(e) => onChange(e.id)}
                                  value={selectedBankBranch ?? null}
                                  classNamePrefix="select"
                                  placeholder="Select an operation"
                                  style={{
                                    lineHeight: '35px',
                                    color: '#7e7e7e',
                                    paddingLeft: ' 15px'
                                  }}
                                />
                              );
                            }}
                          /> */}
                          <AccReactSelectInputController
                            control={control}
                            name="operationId"
                            options={OperationOptions}
                            isClearable
                          />
                          {/* {errors && (
                            <p className="text-danger m-0">
                              {errors.operationId?.message}
                            </p>
                          )} */}
                        </div>
                      </div>

                      <div className="form-group mb-2 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-voucherName">
                          Voucher Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-voucherName"
                            name="val-voucherName"
                            placeholder="New Voucher Name"
                            {...register('voucherName')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.voucherName?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-code">
                          Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-code"
                            name="val-code"
                            placeholder="Voucher Code"
                            {...register('code')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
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
                            addVoucherInProgress || updateVoucherInProgress
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            addVoucherInProgress || updateVoucherInProgress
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

export default VoucherType;

