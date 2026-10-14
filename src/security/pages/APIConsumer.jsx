// --- third-party packages ---
import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import copy from 'copy-to-clipboard';
import { useForm } from 'react-hook-form';
import {
  MdAutorenew,
  MdContentCopy,
  MdDelete,
  MdModeEditOutline
} from 'react-icons/md';
import * as yup from 'yup';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import Loading from '@accounting/components/common/Loading';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useAccUrlPagination from '@accounting/hooks/useAccUrlPagination';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { SecurityComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import AdminFormActions from '../components/common/AdminFormActions';
import StatusBadge from '../components/common/StatusBadge';
import useSecurityCreate from '../hooks/useSecurityCreate';
import useSecurityDelete from '../hooks/useSecurityDelete';
import useSecurityUpdate from '../hooks/useSecurityUpdate';

const consumerSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('API Consumer name required')
    .max(200, 'API Consumer name should be less than 200 characters'),
  tokenExpirationMinutes: yup
    .number()
    .typeError('Token Expiration Minutes should be number')
    .required('Token Expiration Minutes is required')
});

const EMPTY_FORM = { name: '', tokenExpirationMinutes: '', isActive: true };

const toFormValues = (consumer) => ({
  name: consumer?.name ?? '',
  tokenExpirationMinutes: consumer?.tokenExpirationMinutes ?? '',
  isActive: consumer?.isActive ?? true
});

const copyApiKey = (apiKey) => {
  if (!apiKey) return;
  if (copy(apiKey)) notifySuccess('API key copied');
  else notifyError('Could not copy the API key');
};

const headings = [
  { label: 'Consumer Name', key: 'name' },
  {
    label: 'Token Expiration (minutes)',
    key: 'tokenExpirationMinutes',
    className: 'text-end',
    style: { width: '14rem' }
  },
  {
    label: 'Status',
    key: 'isActive',
    className: 'text-center',
    style: { width: '8rem' },
    render: (value) => <StatusBadge isActive={value} />
  }
];

const filterFields = [
  {
    label: 'Consumer Name',
    name: 'name',
    type: 'text',
    placeholder: 'Search by consumer name'
  }
];

const APIConsumer = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [consumerId, setConsumerId] = useState(null);
  const [searchLayout, setSearchLayout] = useState(false);

  const { hasViewPermission, hasAddPermission } = useAccessPermission();
  const {
    page,
    size,
    searchParam,
    setPage,
    setSize,
    setSearch,
    rollbackPageByRecords
  } = useAccUrlPagination();
  const isUpdating = !!consumerId;

  const {
    data: { data: allConsumers = {} } = {},
    isLoading: allConsumerLoading,
    refetch: allConsumerRefetch
  } = useQuery(
    [
      `/api/ApiConsumer/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      enabled: hasViewPermission,
      // A delete that empties the last page steps back to the one before.
      onSuccess: ({ data }) => rollbackPageByRecords(data?.totalRecords)
    }
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(consumerSchema),
    defaultValues: EMPTY_FORM
  });

  const closeForm = () => {
    setIsFormOpen(false);
    setConsumerId(null);
    reset(EMPTY_FORM);
  };

  const {
    data: { data: consumerForUpdate } = {},
    isFetching: consumerForUpdateLoading
  } = useQuery([`/api/ApiConsumer/Get/${consumerId}`], {
    enabled: isUpdating,
    onSuccess: ({ data }) => reset(toFormValues(data)),
    onError: (error) => {
      errorMessageHandler(error);
      closeForm();
    }
  });

  const onSaved = () => {
    closeForm();
    allConsumerRefetch();
  };

  const { mutate: consumerCreateMutation, isLoading: consumerCreateLoading } =
    useSecurityCreate({ endpoint: '/api/ApiConsumer/Add', onSuccess: onSaved });

  const { mutate: consumerUpdateMutation, isLoading: consumerUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/ApiConsumer/Update',
      onSuccess: onSaved
    });

  const { mutate: deleteMutation, isLoading: deleteLoading } =
    useSecurityDelete({
      endpoint: 'api/ApiConsumer/Delete',
      onSuccess: allConsumerRefetch
    });

  const { mutate: updateApiKeyMutation, isLoading: updateApiKeyLoading } =
    useSecurityUpdate({
      endpoint: 'api/ApiConsumer/GetApiKey',
      onSuccess: allConsumerRefetch
    });

  const handleFormSubmit = (data) => {
    if (isUpdating) {
      consumerUpdateMutation({ ...data, id: consumerId });
    } else {
      consumerCreateMutation(data);
    }
  };

  const handleAdd = () => {
    setConsumerId(null);
    reset(EMPTY_FORM);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleEdit = (row) => {
    setConsumerId(row?.id);
    setSearchLayout(false);
    setIsFormOpen(true);
  };

  const handleDelete = async (row) => {
    if (!row?.id) return;
    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;
    deleteMutation(row.id);
    closeForm();
  };

  const handleApiKeyRefresh = async (row) => {
    if (!row?.id) return;
    const isConfirmed = await checkForConfirmation({
      title: 'Refresh API key?',
      msg: `"${row?.name}" will get a new API key and the current one stops working.`,
      confirmButtonText: 'Yes, refresh'
    });
    if (isConfirmed) updateApiKeyMutation({ id: row.id });
  };

  const handleFormReset = () =>
    reset(isUpdating ? toFormValues(consumerForUpdate) : EMPTY_FORM);

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: SecurityComponentCode.Update,
      disableHandler: (row) => row?.id === consumerId
    },
    {
      icon: <MdContentCopy color="var(--btn-secondary-text)" size={16} />,
      handler: (row) => copyApiKey(row?.apiKey),
      bgColor: 'btn-secondary',
      tooltip: 'Copy API key',
      disableHandler: (row) => !row?.apiKey
    },
    {
      icon: <MdAutorenew color="white" size={16} />,
      handler: handleApiKeyRefresh,
      bgColor: 'btn-info',
      tooltip: 'Refresh API key',
      componentCode: SecurityComponentCode.GetApiKey,
      disableHandler: (row) => row?.id === consumerId || updateApiKeyLoading
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: SecurityComponentCode.Delete,
      disableHandler: () => deleteLoading
    }
  ];

  return (
    <div>
      <AccPageTitle activeMenu="API Consumer" motherMenu="Configuration" />

      <div className="card">
        <CommonCardHeader
          title={
            isFormOpen
              ? `${isUpdating ? 'Update' : 'Create'} API Consumer`
              : 'API Consumer List'
          }
          addbtn={isFormOpen}
          handleAdd={handleAdd}
          handleClose={closeForm}
          searchlayout={searchLayout}
          setSearchLayout={setSearchLayout}
          refetch={allConsumerRefetch}
          disabledAdd={!hasAddPermission}
          disabledFilter={!hasViewPermission}
        />

        {isFormOpen && (
          <div className="card-body border-bottom">
            {isUpdating && consumerForUpdateLoading ? (
              <Loading />
            ) : (
              <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                <div className="row align-items-end">
                  <div className="col-12 col-md-6 col-xl-4">
                    <CommonInputFields
                      name="name"
                      label="API Consumer Name"
                      type="text"
                      placeholder="Enter consumer name"
                      required
                      floatingLabel
                      control={control}
                      errors={errors}
                    />
                  </div>
                  <div className="col-12 col-md-6 col-xl-3">
                    <CommonInputFields
                      name="tokenExpirationMinutes"
                      label="Token Expiration (minutes)"
                      type="number"
                      placeholder="e.g. 60"
                      required
                      floatingLabel
                      control={control}
                      errors={errors}
                    />
                  </div>
                  <div className="col-12 col-md-6 col-xl-2">
                    <CommonInputFields
                      name="isActive"
                      label="Status"
                      type="status"
                      floatingLabel
                      control={control}
                      errors={errors}
                    />
                  </div>
                </div>
                <AdminFormActions
                  isUpdating={isUpdating}
                  isSaving={consumerCreateLoading || consumerUpdateLoading}
                  onReset={handleFormReset}
                  testIdPrefix="api-consumer-form"
                />
              </form>
            )}
          </div>
        )}

        {searchLayout && hasViewPermission && (
          <CommonFilterFields
            fields={filterFields}
            searchValues={{ name: searchParam }}
            getSearchFieldsValue={(values) => setSearch(values?.name ?? '')}
            refetch={allConsumerRefetch}
          />
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <CommonTable
              headings={headings}
              data={allConsumers}
              isLoading={allConsumerLoading}
              actionIcons={actionIcons}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              highlightedRow={consumerId}
              testId="api-consumer-table"
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </div>
  );
};

export default APIConsumer;
