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
// import CommonInputFields from '../../components/common/CommonInputFields';
// import CommonTooltip from '../../components/common/CommonTooltip';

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

const VoucherParticulars = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const voucherParticularAddSchema = yup
    .object({
      code: yup.string().trim().required('Code is required'),
      name: yup.string().trim().required('Name is required'),
      particularType: yup
        .string()
        .trim()
        .required('Particular type is required')
    })
    .required();

  const { VOUCHER_PARTICULAR, INTEGRATION_TITLE_TXT, VOUCHER_PARTICULAR_LIST } =
    BREADCRUMB_TEXT.otaIntegration;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const headings = [
    { label: 'Name', className: '', key: 'name' },
    { label: 'Code', className: '', key: 'code' },
    { label: 'Particular Type', className: '', key: 'particularTypeName' }
    // {
    //   label: 'Supplier Wise',
    //   className: '',
    //   key: 'isSupplierWise',
    //   render: (value) => {
    //     if (value === false) {
    //       return (
    //         <div className="text-center">
    //           <CommonTooltip text="No" placement="top">
    //             ❌
    //           </CommonTooltip>
    //         </div>
    //       );
    //     } else {
    //       return (
    //         <div className="text-center">
    //           <CommonTooltip text="Yes" placement="top">
    //             ✔️
    //           </CommonTooltip>{' '}
    //         </div>
    //       );
    //     }
    //   }
    // }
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
    formState: { errors }
  } = useForm({
    resolver: yupResolver(voucherParticularAddSchema),
    values: {
      name: editableItem?.name,
      code: editableItem?.code,
      // isSupplierWise: editableItem?.isSupplierWise,
      particularType: editableItem?.particularType
    }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Create Operation
  const addParticularEndPint = API.ADD_VOUCHER_PARTICULAR;
  const { mutate: AddVoucherType, isLoading: addParticularInProgress } =
    usePost(addParticularEndPint, onSuccess);

  //Update Operation
  const particularUpdateEndpoint = API.UPDATE_VOUCHER_PARTICULAR;
  const { mutate: UpdateVoucherType, isLoading: updateParticularInProgress } =
    usePut(particularUpdateEndpoint, onSuccess);

  //Delete Operation
  const particularDeleteEndpoint = API.DEL_VOUCHER_PARTICULAR;
  const { mutate, isLoading: Loading } = useDelete(
    particularDeleteEndpoint,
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
    // data.isSupplierWise === 'true'
    //   ? (data.isSupplierWise = true)
    //   : (data.isSupplierWise = false);

    if (isUpdating) {
      data.id = editableItem?.id;
      UpdateVoucherType(data);
    } else {
      AddVoucherType(data);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('name', editableItem?.name);
      setValue('code', editableItem?.code);
      // setValue('isSupplierWise', editableItem?.isSupplierWise);
      setValue('particularType', editableItem?.particularType);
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

  const ParticularTypeOptions = [
    {
      name: 'Common',
      id: '1'
    },
    {
      name: 'Supplier',
      id: '2'
    },
    {
      name: 'NonSupplier',
      id: '3'
    }
  ];

  const searchFields = [
    {
      label: 'Particular Type',
      name: 'particularType',
      type: 'dropdown',
      placeholder: 'Select An Option',
      dataLabel: 'name',
      dataValue: 'id',
      options: ParticularTypeOptions
    },
    {
      label: 'Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code'
    }
    // {
    //   label: 'Supplier Wise',
    //   name: 'isSupplierWise',
    //   type: 'booleanRadio'
    // }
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

  // Get particulars list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.VOUCHER_PARTICULAR_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={VOUCHER_PARTICULAR}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={VOUCHER_PARTICULAR_LIST}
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
                    <h3>Add Voucher Particular</h3>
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
                          htmlFor="val-name">
                          Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="New Voucher Name"
                            {...register('name')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-2 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-particularType">
                          Particular Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <select
                            className="form-select"
                            id="val-particularType"
                            name="val-particularType"
                            {...register('particularType')}>
                            <option value={''} hidden>
                              Please Select An Option
                            </option>
                            {ParticularTypeOptions?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>

                          {errors && (
                            <p className="text-danger m-0">
                              {errors.particularType?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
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
                            placeholder="Enter Code"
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

                      {/* <div className="form-group row">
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
                      </div> */}

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            addParticularInProgress ||
                            updateParticularInProgress
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            addParticularInProgress ||
                            updateParticularInProgress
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

export default VoucherParticulars;

