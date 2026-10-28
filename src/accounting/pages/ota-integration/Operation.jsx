// --- third-party packages ---
import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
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
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const FIELD_COL = 'col-12 col-lg-6';

// Static list - hoisted out of the component so it isn't rebuilt every render.
const SERVICE_DROPDOWN = [
  { name: 'Flight', id: 1 },
  { name: 'Tour', id: 2 },
  { name: 'Visa', id: 3 },
  { name: 'TravelInsurance', id: 4 },
  { name: 'GroupFare', id: 5 },
  { name: 'MeetAndGreet', id: 6 },
  { name: 'Hotel', id: 7 },
  { name: 'Umrah', id: 8 },
  { name: 'CashOnDelivery', id: 9 }
];

const TABLE_HEADINGS = [
  { label: 'Operation Name', className: '', key: 'operationName' },
  { label: 'Operation Code', className: '', key: 'operationCode' },
  { label: 'Service Name', className: '', key: 'serviceName' },
  { label: 'Transaction Date', className: '', key: 'transactionDate' },
  { label: 'Voucher Type', className: '', key: 'voucherCategoryName' }
];

const INITIAL_VALUES = {
  operationName: '',
  operationCode: '',
  serviceId: '',
  transactionDate: '',
  voucherCategoryId: null
};

// Hoisted: it depends on nothing from the component, so rebuilding it on every
// render only churned the resolver.
const operationAddSchema = yup
  .object({
    operationName: yup.string().trim().required('Operation name is required'),
    operationCode: yup.string().trim().required('Operation code is required'),
    serviceId: yup.string().trim().required('Service name is required'),
    transactionDate: yup
      .string()
      .trim()
      .required('Transaction date is required'),
    // Optional by design - a operation may not be tied to a voucher type.
    voucherCategoryId: yup.string().nullable()
  })
  .required();

const Operation = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { OPERATION, INTEGRATION_TITLE_TXT, OPERATION_LIST } =
    BREADCRUMB_TEXT.otaIntegration;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const canOpenForm = hasAddPermission || hasUpdatePermission;

  // Fetched with the page rather than on modal open: a react-select can only
  // render a LABEL for a value once its options exist, so loading these lazily
  // would leave an edited record's Voucher Type looking blank for a moment.
  const { data: { data: voucherCategoryOptions = [] } = {} } = useGET(
    API.DOCUMENT_TYPES_DD,
    null,
    canOpenForm
  );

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
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(operationAddSchema),
    defaultValues: INITIAL_VALUES,
    values: isEmptyObject(editableItem)
      ? INITIAL_VALUES
      : {
          operationName: editableItem?.operationName,
          operationCode: editableItem?.operationCode,
          serviceId: editableItem?.serviceId?.toString(),
          transactionDate: editableItem?.transactionDate ?? '',
          voucherCategoryId: editableItem?.voucherCategoryId ?? null
        }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Create Operation
  const { mutate: AddOperation, isLoading: addOperationInProgress } = usePost(
    API.ADD_OPERATION,
    onSuccess
  );

  //Update Operation
  const { mutate: UpdateOperation, isLoading: updateOperationInProgress } =
    usePut(API.UPDATE_OPERATION, onSuccess);

  //Delete Operation
  const { mutate } = useDelete(API.DEL_OPERATION, onSuccess);

  const handleDelete = (item) => {
    const id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          mutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    const payload = {
      id: editableItem?.id,
      operationName: data?.operationName?.trim(),
      operationCode: data?.operationCode?.trim(),
      serviceId: parseInt(data?.serviceId),
      transactionDate: data?.transactionDate?.trim(),
      // id-key convention: never submit '' - either the selected id or null.
      voucherCategoryId: data?.voucherCategoryId || null
    };

    if (isUpdating) {
      UpdateOperation(payload);
    } else {
      AddOperation(payload);
    }
  };

  // clear form data
  const fnClear = () => reset();

  // One definition per field, rendered by the same mapper below - the labels,
  // required markers and error text all come from CommonInputFields'
  // CustomFieldLayout, so no per-field markup is repeated.
  const operationFormFields = [
    {
      label: 'Operation Name',
      name: 'operationName',
      type: 'text',
      placeholder: 'New Operation',
      required: true
    },
    {
      label: 'Operation Code',
      name: 'operationCode',
      type: 'text',
      placeholder: 'Operation Code',
      required: true
    },
    {
      label: 'Service Name',
      name: 'serviceId',
      type: 'dropdown',
      placeholder: 'Please Select A Service',
      options: SERVICE_DROPDOWN,
      dataLabel: 'name',
      dataValue: 'id',
      required: true
    },
    {
      label: 'Transaction Date',
      name: 'transactionDate',
      type: 'text',
      placeholder: 'Enter Transaction Date',
      required: true
    },
    {
      label: 'Voucher Type',
      name: 'voucherCategoryId',
      type: 'searchableDropdown',
      placeholder: 'Select Voucher Type',
      options: voucherCategoryOptions,
      labelKey: 'name',
      valueKey: 'id',
      isClearable: true
    }
  ];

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
      options: SERVICE_DROPDOWN,
      dataLabel: 'name',
      dataValue: 'id'
    }
  ];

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

  // Get all operation list
  const { data, isLoading, refetch } = useGET(
    API.OPERATION_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const inProgress = addOperationInProgress || updateOperationInProgress;

  return (
    <>
      <AccPageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu={OPERATION} />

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
            {isAdd && canOpenForm && (
              // Title and the close (X) button come from CommonModal itself -
              // the hand-rolled header row and MdClose div this replaced were
              // duplicating what showCloseButton already renders.
              <CommonModal
                show={true}
                onClose={modalClose}
                showCloseButton
                title={`${isUpdating ? 'Update' : 'Add'} Operation Info`}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  {operationFormFields.map((field) => (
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
                      disabled={inProgress || !isDirty}>
                      Reset
                    </Button>

                    <Button
                      type="submit"
                      variant="success"
                      disabled={inProgress || !isDirty}>
                      Save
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
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={TABLE_HEADINGS}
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
