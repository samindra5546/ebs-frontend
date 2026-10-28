// --- third-party packages ---
import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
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
import { deleteConfirmation } from '@accounting/utils/confirmations';
import {
  booleanOptions,
  postingKeyTypesMap
} from '@accounting/utils/constants';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const PostingKey = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const { data: ReconGLForDD } = useGET(API.RECON_GL_FOR_DD);
  const postingKeyTypeOptions =
    ReconGLForDD?.data?.map((pk) => ({
      name: pk?.name,
      id: pk?.id
    })) || [];

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Posting Key Code', className: '', key: 'code' },
    { label: 'Posting Key Name', className: '', key: 'name' },
    {
      label: 'Is SPGL',
      className: '',
      key: 'isSPGL',
      render: (value) => (value ? 'Yes' : 'No')
    },
    {
      label: 'Is Debit',
      className: '',
      key: 'isDebit',
      render: (value) => (value ? 'Yes' : 'No')
    },
    {
      label: 'Posting Key Type',
      className: '',
      key: 'type',
      render: (value) =>
        `${postingKeyTypesMap?.get(value) ? `${postingKeyTypesMap?.get(value)} - (${value})` : ''}`
    }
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

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        name: yup.string().required('Posting Key Name is required.'),
        code: yup.string().required('Posting Key Code is required.'),
        isSPGL: yup
          .boolean()
          .transform((value) => (value === '' ? undefined : value))
          .required('SPGL is required'),
        isDebit: yup
          .boolean()
          .transform((value) => (value === '' ? undefined : value))
          .required('Is Debit is required'),
        type: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Posting Key Type is required')
      })
    ),
    defaultValues: {
      name: '',
      code: '',
      isSPGL: true,
      isDebit: true,
      type: 1
    },
    values:
      Object.keys(editableItem)?.length > 0
        ? {
            name: editableItem?.name,
            code: editableItem?.code,
            isSPGL: editableItem?.isSPGL,
            isDebit: editableItem?.isDebit,
            type: editableItem?.type
          }
        : {
            name: '',
            code: '',
            isSPGL: true,
            isDebit: true,
            type: 1
          }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    allPostingKeyRefetch();
    fnClear();
  };

  //Create Posting Key
  const {
    mutate: createPostingKeyMutate,
    isLoading: isCreatePostingKeyLoading
  } = usePost(API.create_posting_key__api, onSuccess);

  //Update Posting Key
  const {
    mutate: updatePostingKeyMutate,
    isLoading: isUpdatePostingKeyLoading
  } = usePut(API.update_posting_key__api, onSuccess);

  //Delete Posting Key
  const {
    mutate: deletePostingKeyMutate,
    isLoading: isDeletePostingKeyLoading
  } = useDelete(API.delete_posting_key__api, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deletePostingKeyMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      updatePostingKeyMutate(data);
    } else {
      createPostingKeyMutate(data);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('name', editableItem?.name, { shouldDirty: true });
      setValue('code', editableItem?.code, { shouldDirty: true });
      setValue('isSPGL', editableItem?.isSPGL, { shouldDirty: true });
      setValue('isDebit', editableItem?.isDebit, { shouldDirty: true });
      setValue('type', editableItem?.type, { shouldDirty: true });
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

  // Get all Posting Key list
  const {
    data: allPostingKeyData,
    isLoading: isAllPostingKeyLoading,
    refetch: allPostingKeyRefetch
  } = useGET(
    API.get_all_posting_key__api +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const fields = [
    {
      label: 'Post Key Name',
      name: 'name',
      type: 'text',
      isRequired: true
    },
    {
      label: 'Post Key Code',
      name: 'code',
      type: 'text',
      isRequired: true
    },
    {
      label: 'Is SPGL',
      name: 'isSPGL',
      type: 'searchableDropdown',
      options: booleanOptions(),
      required: true,
      dataLabel: 'name',
      dataValue: 'code',
      isSearchable: true
    },
    {
      label: 'Is Debit',
      name: 'isDebit',
      type: 'searchableDropdown',
      options: booleanOptions(),
      required: true,
      dataLabel: 'name',
      dataValue: 'code',
      isSearchable: true
    },
    {
      label: 'Posting Key Type',
      name: 'type',
      type: 'searchableDropdown',
      options: postingKeyTypeOptions,
      required: true,
      isSearchable: true
    }
  ];

  const isMutationLoading =
    isCreatePostingKeyLoading ||
    isUpdatePostingKeyLoading ||
    isDeletePostingKeyLoading;

  const shouldDisableActions = isMutationLoading || !isDirty;

  return (
    <>
      <AccPageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={'Posting Key'} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Posting Keys'}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={allPostingKeyRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{isUpdating ? 'Update' : 'Add'} Posting Key Info</h3>
                    <div onClick={modalClose}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    {fields?.map((field) => (
                      <div key={field?.name}>
                        <CommonInputFields
                          errors={errors}
                          control={control}
                          type={field?.type}
                          name={field?.name}
                          label={field?.label}
                          placeholder={field?.placeholder}
                          required={field?.isRequired}
                          {...(field?.type === 'searchableDropdown' && {
                            placeholder: 'Select a value',
                            labelKey: field?.dataLabel,
                            valueKey: field?.dataValue,
                            options: field?.options,
                            isClearable: true
                            // onChangeHandler: (data) => field?.handler(data)
                          })}
                        />
                      </div>
                    ))}

                    <div className="d-flex justify-content-end gap-3 mt-4">
                      <Button
                        type="button"
                        variant="danger"
                        onClick={fnClear}
                        disabled={shouldDisableActions}>
                        Reset
                      </Button>

                      <Button
                        type="submit"
                        variant="success"
                        disabled={shouldDisableActions}>
                        {isUpdating ? 'Update' : 'Save'}
                      </Button>
                    </div>
                  </form>
                </div>
              </CommonModal>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={fields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={allPostingKeyRefetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allPostingKeyData?.data}
                  isLoading={isAllPostingKeyLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={allPostingKeyRefetch}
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

export default PostingKey;

