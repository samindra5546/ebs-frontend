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
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';

// --- local ---
import styles from '../chequeManagement/common.module.css';

const VoucherType = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const voucherTypeAddSchema = yup
    .object({
      code: yup.string().trim().required('Code is required'),
      voucherName: yup.string().trim().required('Voucher name is required'),
      voucherCategoryId: yup
        .string()
        .trim()
        .required('Voucher Type is required')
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
    { label: 'Voucher Name', className: '', key: 'voucherName' },
    { label: 'Voucher Code', className: '', key: 'code' },
    { label: 'Voucher Type', className: '', key: 'voucherCategoryName' }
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

  const initialValues = {
    code: '',
    voucherName: '',
    voucherCategoryId: ''
  };

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(voucherTypeAddSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          code: editableItem?.code,
          voucherName: editableItem?.voucherName,
          voucherCategoryId: editableItem?.voucherCategoryId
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

  const { data: { data: documentTypeList } = { data: [] } } = useGET(
    API.DOCUMENT_TYPES_DD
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
  const fnClear = () => reset();

  // Get operation dropdown list
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  // One definition for both the add/update modal and the search panel.
  const voucherTypeFields = [
    {
      label: 'Voucher Name',
      name: 'voucherName',
      type: 'text',
      placeholder: 'Enter Voucher Name',
      required: true
    },
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code',
      required: true
    },
    {
      label: 'Voucher Type',
      name: 'voucherCategoryId',
      type: 'searchableDropdown',
      placeholder: 'Select Voucher Type',
      options: documentTypeList,
      isClearable: true,
      optionMaxWidth: '100%',
      required: true
    }
  ];
  // Filters are never mandatory, so the search panel drops the required mark.
  const searchFields = voucherTypeFields.map((field) => ({
    ...field,
    required: false
  }));

  //actions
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

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all voucher type list
  const { data, isLoading, refetch } = useGET(
    API.VOUCHER_TYPE_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <AccPageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={VOUCHER_TYPE}
      />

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
                      {voucherTypeFields.map((field) => (
                        <div className="mb-3" key={field.name}>
                          <CommonInputFields
                            control={control}
                            errors={errors}
                            floatingLabel
                            noBottomMargin
                            {...field}
                          />
                        </div>
                      ))}

                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="reset"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            addVoucherInProgress ||
                            updateVoucherInProgress ||
                            !isDirty
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-success"
                          disabled={
                            addVoucherInProgress ||
                            updateVoucherInProgress ||
                            !isDirty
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
