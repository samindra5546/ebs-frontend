import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import * as yup from 'yup';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import CommonInputFields from '../../components/common/CommonInputFields';
import useAccessPermission from '../../hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { postingKeyTypes, postingKeyTypesMap } from '../../utils/constants';

const SPGL = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const postingKeyTypeOptions =
    Object.entries(postingKeyTypes || {})?.map((pk) => ({
      name: pk?.[0],
      code: pk?.[1]
    })) || [];

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'SPGL Code', className: '', key: 'code' },
    { label: 'SPGL Name', className: '', key: 'name' },
    {
      label: 'SPGL Type',
      className: '',
      key: 'type',
      render: (value) => `${postingKeyTypesMap?.get(value)} - (${value})`
    },
    { label: 'SPGL Indicator', className: '', key: 'spglIndicator' }
  ];

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(Object.keys(data)?.length > 0);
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

  const searchFields = [
    {
      label: 'SPGL Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter SPGL Code'
    },
    {
      label: 'SPGL Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter SPGL Name'
    },
    {
      label: 'SPGL Type',
      name: 'type',
      type: 'dropdown',
      options: postingKeyTypeOptions,
      dataLabel: 'name',
      dataValue: 'code',
      placeholder: 'Select SPGL Type'
    },
    {
      label: 'SPGL Indicator',
      name: 'SPGLIndicator',
      type: 'text',
      placeholder: 'Enter SPGL Indicator'
    },
  ];

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        code: yup.string().required('SPGL Code is required.'),
        name: yup.string().required('SPGL Name is required.'),
        type: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('SPGL Type is required'),
        spglIndicator: yup.string().required('SPGL Name is required.')
      })
    ),
    defaultValues: {
      name: '',
      code: '',
      type: 1,
      spglIndicator: ''
    },
    values:
      Object.keys(editableItem)?.length > 0
        ? {
            name: editableItem?.name,
            code: editableItem?.code,
            type: editableItem?.type,
            spglIndicator: editableItem?.spglIndicator
          }
        : {
            name: '',
            code: '',
            spglIndicator: '',
            type: 1
          }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    allSPGLRefetch();
    fnClear();
  };

  //Create SPGL
  const { mutate: createSPGLMutate, isLoading: isCreateSPGLLoading } = usePost(
    API.create_spgl__api,
    onSuccess
  );

  //Update SPGL
  const { mutate: updateSPGLMutate, isLoading: isUpdateSPGLLoading } = usePut(
    API.update_spgl__api,
    onSuccess
  );

  //Delete SPGL
  const { mutate: deleteSPGLMutate, isLoading: isDeleteSPGLLoading } =
    useDelete(API.delete_spgl__api, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteSPGLMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      updateSPGLMutate(data);
    } else {
      createSPGLMutate(data);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('name', editableItem?.name);
      setValue('code', editableItem?.code);
      setValue('type', editableItem?.type);
      setValue('spglIndicator', editableItem?.spglIndicator);
    } else {
      reset();
    }
  };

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

  // Get all SPGL list
  const {
    data: allSPGLData,
    isLoading: isAllSPGLLoading,
    refetch: allSPGLRefetch
  } = useGET(
    API.get_all_spgl__api +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={'SPGL'} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'SPGLs'}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={allSPGLRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{isUpdating ? 'Update' : 'Add'} SPGL Info</h3>
                    <div onClick={modalClose}>
                      <MdClose style={{cursor: 'pointer'}} size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {/* SPGL Name */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-name">
                          SPGL Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'name'}
                            type={'text'}
                            placeholder={'Enter SPGL name'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* SPGL Code */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-code">
                          SPGL Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'code'}
                            type={'text'}
                            placeholder={'Enter SPGL code'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* SPGL Type */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="type">
                          SPGL Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'type'}
                            type={'dropdown'}
                            options={postingKeyTypeOptions}
                            dataValue="code"
                            dataLabel="name"
                            placeholder={'Select a value'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.type?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* SPGL Indicator */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-name">
                          SPGL Indicator
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'spglIndicator'}
                            type={'text'}
                            placeholder={'Enter SPGL name'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.spglIndicator?.message}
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
                            isCreateSPGLLoading ||
                            isUpdateSPGLLoading ||
                            isDeleteSPGLLoading
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            isCreateSPGLLoading ||
                            isUpdateSPGLLoading ||
                            isDeleteSPGLLoading
                          }>
                          {isUpdating ? 'Update' : 'Save'}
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
                refetch={allSPGLRefetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allSPGLData?.data}
                  isLoading={isAllSPGLLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={allSPGLRefetch}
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

export default SPGL;
