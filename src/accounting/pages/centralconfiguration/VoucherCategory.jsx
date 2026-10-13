// --- third-party packages ---
import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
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
import {
  postingKeyTypes,
  postingKeyTypesMap
} from '@accounting/utils/constants';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';

const VoucherCategory = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

  const [isAdd, setIsAdd] = useState(false);
  const [isView, setIsView] = useState(false);
  const [currentFinancialData, setCurrentFinancialData] = useState([]);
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
    { label: 'Voucher Type Code', className: '', key: 'code' },
    { label: 'Voucher Type Name', className: '', key: 'name' },
    // {
    //   label: 'Voucher Type',
    //   className: '',
    //   key: 'type',
    //   render: (value) => `${postingKeyTypesMap?.get(value)} - (${value})`
    // },
    { label: 'From Range', className: '', key: 'fromRange' },
    { label: 'To Range', className: '', key: 'toRange' }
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
      label: 'Voucher Type Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Voucher Type Code'
    },
    {
      label: 'Voucher Type Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Voucher Type Name'
    },
    {
      label: 'Voucher Type',
      name: 'type',
      type: 'dropdown',
      options: postingKeyTypeOptions,
      dataLabel: 'name',
      dataValue: 'code',
      placeholder: 'Select Voucher Type'
    }
  ];

  const { data: voucherNumberFormat } = useGET(
    API.GetVoucherNumberFormat,
    null,
    isAdd
  );
  const sequenceSegment = voucherNumberFormat?.data?.voucherNumberFormat?.find(
    (segment) => segment?.name === 'SequenceNumber'
  );
  const isRangeRequired = !!sequenceSegment?.useRange;
  const sequenceLength = sequenceSegment?.length;

  const rangeField = (label) =>
    yup
      .number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .positive("Can't be negative")
      .required(`${label} is required.`);

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      yup.object().shape({
        code: yup
          .string()
          .required('Voucher Type Code is required.')
          .test(
            'max-length-two',
            'Category Code length cannot be greater than 2',
            (value) => value?.length <= 2
          ),
        name: yup.string().required('Voucher Type Name is required.'),
        type: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Voucher Type is required'),
        ...(isRangeRequired && {
          fromRange: rangeField('From Range'),
          toRange: rangeField('To Range')
            .when('fromRange', ([fromRange], schema) =>
              fromRange !== undefined
                ? schema.moreThan(
                    fromRange,
                    'To Range must be greater than From Range'
                  )
                : schema
            )
            .test('range-length', function (toRange) {
              const { fromRange } = this.parent;
              if (
                !sequenceLength ||
                !fromRange ||
                !toRange ||
                toRange <= fromRange
              )
                return true;
              const difference = toRange - fromRange;
              const differenceLength = String(difference).length;
              return (
                differenceLength === sequenceLength ||
                this.createError({
                  message: `Range difference ${difference} has ${differenceLength} digits; it must have ${sequenceLength} digits to match the Sequence Number length.`
                })
              );
            })
        })
      })
    ),
    defaultValues: {
      name: '',
      code: '',
      type: 4,
      fromRange: '',
      toRange: ''
    },
    values: !isEmptyObject(editableItem)
      ? {
          name: editableItem?.name,
          code: editableItem?.code,
          type: editableItem?.type,
          fromRange: editableItem?.fromRange?.toString(),
          toRange: editableItem?.toRange?.toString()
        }
      : {
          name: '',
          code: '',
          fromRange: '',
          toRange: '',
          type: 4
        }
  });

  const rangeDifference = Number(watch('toRange')) - Number(watch('fromRange'));
  const showRangeDifference =
    !!watch('fromRange') && !!watch('toRange') && rangeDifference > 0;

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    allVoucherCategoryRefetch();
    fnClear();
  };

  //Create Voucher Category
  const {
    mutate: createVoucherCategoryMutate,
    isLoading: isCreateVoucherCategoryLoading
  } = usePost(API.create_voucher_category__api, onSuccess);

  //Update Voucher Category
  const {
    mutate: updateVoucherCategoryMutate,
    isLoading: isUpdateVoucherCategoryLoading
  } = usePut(API.update_voucher_category__api, onSuccess);

  //Delete Voucher Category
  const {
    mutate: deleteVoucherCategoryMutate,
    isLoading: isDeleteVoucherCategoryLoading
  } = useDelete(API.delete_voucher_category__api, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteVoucherCategoryMutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    const { fromRange, toRange, ...rest } = data;

    const payload = {
      ...rest,
      id: editableItem?.id,
      ...(isRangeRequired && {
        fromRange: parseInt(fromRange),
        toRange: parseInt(toRange)
      })
    };

    if (isUpdating) {
      updateVoucherCategoryMutate(payload);
    } else {
      createVoucherCategoryMutate(payload);
    }
  };

  // clear form data
  const fnClear = () => reset();

  const isMutating =
    isCreateVoucherCategoryLoading ||
    isUpdateVoucherCategoryLoading ||
    isDeleteVoucherCategoryLoading;

  const voucherTypeInfoFields = [
    {
      label: 'Voucher Type Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Voucher Type Name',
      required: true
    },
    {
      label: 'Voucher Type Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Voucher Type Code',
      maxLength: 2,
      required: true
    },
    {
      label: 'Voucher Type',
      name: 'type',
      type: 'dropdown',
      options: postingKeyTypeOptions,
      dataValue: 'code',
      dataLabel: 'name',
      placeholder: 'Select a value',
      getSelectedValue: (obj) =>
        obj && setValue('type', obj?.code, { shouldDirty: true }),
      required: true
    },
    ...(isRangeRequired
      ? [
          {
            label: 'From Range',
            name: 'fromRange',
            type: 'number',
            placeholder: 'Enter From Range',
            onKeyPress: allowOnlyIntegerNumber,
            rules: { deps: ['toRange'] },
            required: true
          },
          {
            label: 'To Range',
            name: 'toRange',
            type: 'number',
            placeholder: 'Enter To Range',
            onKeyPress: allowOnlyIntegerNumber,
            helpingText:
              showRangeDifference && !errors?.toRange
                ? `Range difference: ${rangeDifference} (${String(rangeDifference).length} digits)`
                : undefined,
            required: true
          }
        ]
      : [])
  ];

  //actions
  const actionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: (item) => {
        setIsView(true);
        setCurrentFinancialData(item);
      },
      bgColor: 'btn-success',
      tooltip: 'View'
    },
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

  // Get all Voucher Category list
  const {
    data: allVoucherCategory,
    isLoading: isAllVoucherCategoryLoading,
    refetch: allVoucherCategoryRefetch
  } = useGET(
    API.get_all_voucher_category__api +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <AccPageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={'Voucher Type'} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher Type'}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={allVoucherCategoryRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal
                show={true}
                onClose={modalClose}
                showCloseButton
                title={`${isUpdating ? 'Update' : 'Add'} Voucher Type`}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  {voucherTypeInfoFields.map((field) => (
                    <CommonInputFields
                      key={field.name}
                      control={control}
                      errors={errors}
                      {...field}
                    />
                  ))}

                  <div className="d-flex justify-content-end gap-3 mt-4">
                    <Button
                      type="reset"
                      variant="danger"
                      onClick={fnClear}
                      disabled={isMutating || !isDirty}>
                      Reset
                    </Button>

                    <Button
                      type="submit"
                      variant="success"
                      disabled={isMutating || !isDirty}>
                      {isUpdating ? 'Update' : 'Save'}
                    </Button>
                  </div>
                </form>
              </CommonModal>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={allVoucherCategoryRefetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allVoucherCategory?.data}
                  isLoading={isAllVoucherCategoryLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={allVoucherCategoryRefetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>

            {/*...................... Modal For View Financial Years ......................*/}
            {isView && (
              <CommonModal show={true}>
                <>
                  <div className="d-flex justify-content-between">
                    <h3>{currentFinancialData?.name}</h3>
                    <div
                      onClick={() => {
                        setIsView(false);
                        setCurrentFinancialData([]);
                      }}>
                      <MdClose style={{ cursor: 'pointer' }} size={16} />
                    </div>
                  </div>
                  <CommonTable
                    headings={[
                      {
                        label: 'Financial Year Name',
                        className: '',
                        key: 'name'
                      },
                      {
                        label: 'Last Generated Number',
                        className: '',
                        key: 'lastGeneratedNumber'
                      }
                    ]}
                    data={currentFinancialData?.financialYears || []}
                    page={0}
                    size={0}
                     disablePagination={true}
                  />
                </>
              </CommonModal>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default VoucherCategory;

