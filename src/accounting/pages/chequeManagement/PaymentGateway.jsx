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
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import styles from '../chequeManagement/common.module.css';

const PaymentGateway = () => {
  const {
    hasViewPermission,
    hasAddPermission
    // hasDownloadPermission,
    // hasUpdatePermission
  } = useAccessPermission();

  const { PAYMENT_GATEWAY_LIST, PAYMENT_GATEWAY, MOTHER_MENU } =
    BREADCRUMB_TEXT.chequeManagement;

  //   const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  //   const handleExport = () => {
  //     const fileName = 'Gateway ';
  //     downloadExcel(API.USER_BRANCH_EXPORT, searchValues, fileName);
  //   };

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editableItem, setEditableItem] = useState({});

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get Map list
  const { data, isLoading, refetch } = useGET(
    API.GET_GATEWAY + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    modalClose();
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const validationSchema = yup
    .object({
      name: yup.string().trim().required('Name is required'),
      code: yup.string().trim().required('Code is required')
    })
    .required();

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      name: null,
      code: null
    },
    values: {
      name: editableItem?.name,
      code: editableItem?.code
    }
  });

  const handleReset = () => {
    reset();
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
    handleReset();
  };

  //Create Map
  const { mutate: CreateMap, isLoading: mapCreationInProgress } = usePost(
    API.ADD_GATEWAY,
    onSuccess
  );

  const onSubmit = (data) => {
    let formData = {
      ...data
    };

    if (isUpdating) {
      formData = { ...formData, id: parseInt(editableItem?.id) };
      UpdateMap(formData);
    } else CreateMap(formData);
  };

  //Update Map
  const { mutate: UpdateMap, isLoading: updateMapInProgress } = usePut(
    API.UPDATE_GATEWAY,
    onSuccess
  );

  const handleEdit = (data) => {
    setEditableItem({
      name: data?.name,
      code: data?.code,
      id: data?.id
    });

    setIsUpdating(true);
  };

  //Delete Map
  const { mutate: DeleteMapping } = useDelete(API.DELETE_GATEWAY, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteMapping(id);
        }
      });
    }
  };

  const headings = [
    { label: 'Payment Gateway', className: '', key: 'name' },
    { label: 'Code', className: '', key: 'code' }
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

  const fields = [
    {
      type: 'text',
      name: 'name',
      label: 'Gateway Name',
      placeholder: 'Enter Gateway Name'
    },
    {
      type: 'text',
      name: 'code',
      label: 'Gateway Code',
      placeholder: 'Enter Gateway Code'
    }
  ];

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={PAYMENT_GATEWAY} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={PAYMENT_GATEWAY_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={isAdd}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              // enableExport={hasDownloadPermission}
              //   enableExport={true}
              //   handleExport={handleExport}
            />

            {/*...................... Create / Update Modal ......................*/}

            <CommonModal show={isAdd || isUpdating}>
              <div>
                <div className="d-flex justify-content-between mb-3">
                  <h3> {isUpdating ? 'Update' : 'Add'} Payment Gateway</h3>
                  <div
                    onClick={modalClose}
                    className={styles.hoverEffectPointer}>
                    <MdClose size={16} />
                  </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                  {fields?.map((field) => (
                    <div className="row p-0 m-0" key={field?.name}>
                      <div className="col-xs-12">
                        <CommonInputFields
                          control={control}
                          type={field?.type}
                          name={field?.name}
                          label={field?.label}
                          placeholder={field?.placeholder}
                          // disabled={field?.disabled}
                          required={true}
                          // floatingLabel={field?.floatingLabel}
                          errors={errors}
                          //   {...(field?.type === 'searchableDropdown' && {
                          //     options: field?.options,
                          //     //   isClearable: true,
                          //     onChangeHandler: (data) =>
                          //       handleSearchableDropdown(data, field?.name),
                          //     optionMaxWidth: '400px'
                          //   })}
                        />
                      </div>
                    </div>
                  ))}

                  <div className="d-flex justify-content-end gap-3 mt-4">
                    <button
                      type="reset"
                      className="btn btn-danger"
                      onClick={handleReset}
                      disabled={mapCreationInProgress || updateMapInProgress}>
                      {isUpdating ? 'Reset' : 'Clear'}
                    </button>

                    <button
                      type="submit"
                      className="btn btn-success"
                      disabled={mapCreationInProgress || updateMapInProgress}>
                      {isUpdating ? 'Update' : 'Save'}
                    </button>
                  </div>
                </form>
              </div>
            </CommonModal>

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={fields}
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

export default PaymentGateway;

