// --- third-party packages ---
import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import {
  allowOnlyIntegerNumber,
  isEmptyObject
} from '@accounting/utils/commonFunc';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const GroupWiseCustomerCodeRange = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Group', className: '', key: 'group' },
    { label: 'From Range', className: '', key: 'from' },
    { label: 'To Range', className: '', key: 'to' }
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
    clearErrors();
  };

  const searchFields = [
    {
      label: 'Group',
      name: 'group',
      type: 'text',
      placeholder: 'Enter Group'
    }
  ];

  const {
    handleSubmit,
    reset,
    control,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        group: yup
          .string()
          .required('Group is required.')
          .test(
            'max-length-twoH',
            'group length cannot be greater than 200 Character',
            (value) => value?.length <= 200
          ),
        from: yup
          .number()
          .positive("Can't be negative")
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('From Range is required.'),
        to: yup
          .number()
          .positive("Can't be negative")
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('To Range is required.')
          .when('from', (from, schema) => {
            return from !== undefined
              ? schema.moreThan(
                  from,
                  'To Range must be greater than From Range'
                )
              : schema;
          })
      })
    ),
    defaultValues: {
      group: '',
      from: '',
      to: ''
    },
    values: !isEmptyObject(editableItem)
      ? {
          group: editableItem?.group,
          from: editableItem?.from?.toString(),
          to: editableItem?.to?.toString()
        }
      : {
          group: '',
          from: '',
          to: ''
        }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    allCustomerCodeRangeRefetch();
    fnClear();
  };

  //Create Customer Code Range
  const {
    mutate: createCustomerCodeRangeMutate,
    isLoading: isCreateCustomerCodeRangeLoading
  } = usePost(API.create_group_wise_customer_code_range__api, onSuccess);

  //Update Customer Code Range
  const {
    mutate: updateCustomerCodeRangeMutate,
    isLoading: isUpdateCustomerCodeRangeLoading
  } = usePut(API.update_group_wise_customer_code_range__api, onSuccess);

  //Delete Customer Code Range
  const {
    mutate: deleteCustomerCodeRangeMutate,
    isLoading: isDeleteCustomerCodeRangeLoading
  } = useDelete(API.delete_group_wise_customer_code_range__api, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteCustomerCodeRangeMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    data.id = editableItem?.id;

    const payload = {
      ...data,
      from: parseInt(data?.from),
      to: parseInt(data?.to)
    };

    if (isUpdating) {
      updateCustomerCodeRangeMutate(payload);
    } else {
      createCustomerCodeRangeMutate(payload);
    }
  };

  // clear form data
  const fnClear = () => reset();

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-warning',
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

  // Get all Customer Code Range list
  const {
    data: allCustomerCodeRangeData,
    isLoading: isAllCustomerCodeRangeLoading,
    refetch: allCustomerCodeRangeRefetch
  } = useGET(
    API.get_all_group_wise_customer_code_range__api +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <AccPageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={'Customer Code Range'}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Customer Code Range'}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={allCustomerCodeRangeRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{isUpdating ? 'Update' : 'Add'} Customer Code Range</h3>
                    <div onClick={modalClose}>
                      <MdClose style={{ cursor: 'pointer' }} size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {/* Group */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-group">
                          Group
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            control={control}
                            name={'group'}
                            type={'text'}
                            placeholder={'Enter Group'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.group?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* From Range */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-from">
                          From Range
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            onKeyPress={allowOnlyIntegerNumber}
                            control={control}
                            name={'from'}
                            type={'number'}
                            placeholder={'Enter From Range'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.from?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* To Range */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-to">
                          To Range
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <CommonInputFields
                            onKeyPress={allowOnlyIntegerNumber}
                            control={control}
                            name={'to'}
                            type={'number'}
                            placeholder={'Enter To Range'}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.to?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="reset"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            isCreateCustomerCodeRangeLoading ||
                            isUpdateCustomerCodeRangeLoading ||
                            isDeleteCustomerCodeRangeLoading ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-success"
                          disabled={
                            isCreateCustomerCodeRangeLoading ||
                            isUpdateCustomerCodeRangeLoading ||
                            isDeleteCustomerCodeRangeLoading ||
                            !isDirty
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
                refetch={allCustomerCodeRangeRefetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allCustomerCodeRangeData?.data}
                  isLoading={isAllCustomerCodeRangeLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={allCustomerCodeRangeRefetch}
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

export default GroupWiseCustomerCodeRange;
