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

const GatewayBankAccountMap = () => {
  const {
    hasViewPermission,
    hasAddPermission
    // hasDownloadPermission,
    // hasUpdatePermission
  } = useAccessPermission();

  const { GATEWAY_ACCOUNT_LIST, GATEWAY_ACCOUNT, MOTHER_MENU } =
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
    API.GATEWAY_ACC_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Gateway list
  const { data: Gateways } = useGET(API.GATEWAY_DD);
  const gatewayOptions = Gateways?.data?.map((item) => ({
    name: `${item?.name} (${item?.code})`,
    code: `${item?.code}`,
    id: item?.id
  }));

  // Bank Account list
  const { data: BankAccountList } = useGET(API.DROPDOWN_ACCOUNT);
  const bankAccountOptions = BankAccountList?.data?.map((item) => ({
    name: `${item?.name} (${item?.code})`,
    code: `${item?.code}`,
    id: item?.id
  }));

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    modalClose();
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const mapSchema = yup
    .object({
      gatewayChannelId: yup
        .string()
        .trim()
        .required('Payment gateway is required'),
      bankAccountId: yup.string().trim().required('Bank account is required')
    })
    .required();

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(mapSchema),
    defaultValues: {
      gatewayChannelId: null,
      bankAccountId: null,
      gatewayCode: null
    },
    values: {
      gatewayChannelId: editableItem?.gatewayChannelId,
      bankAccountId: editableItem?.bankAccountId,
      gatewayCode: editableItem?.gatewayCode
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
    API.ADD_GATEWAY_ACC_MAP,
    onSuccess
  );

  const onSubmit = (data) => {
    let formData = {
      bankAccountId: parseInt(data?.bankAccountId),
      gatewayChannelId: parseInt(data?.gatewayChannelId),
      gatewayCode: data?.gatewayCode
    };

    if (isUpdating) {
      formData = { ...formData, id: parseInt(editableItem?.id) };
      UpdateMap(formData);
    } else CreateMap(formData);
  };

  //Update Map
  const { mutate: UpdateMap, isLoading: updateMapInProgress } = usePut(
    API.UPDATE_GATEWAY_ACC_MAP,
    onSuccess
  );

  const handleEdit = (data) => {
    setEditableItem({
      gatewayChannelId: data?.gatewayChannelId,
      bankAccountId: data?.bankAccountId,
      gatewayCode: data?.gatewayCode,
      id: data?.id
    });

    setIsUpdating(true);
  };

  //Delete Map
  const { mutate: DeleteMapping } = useDelete(
    API.DELETE_GATEWAY_ACC_MAP,
    onSuccess
  );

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
    { label: 'Gateway', className: '', key: 'gatewayName' },
    { label: 'Code', className: '', key: 'gatewayCode' },
    { label: 'Account Name', className: '', key: 'bankAccountName' },
    { label: 'Account Number', className: '', key: 'bankAccountNo' },
    { label: 'COA', className: '', key: 'chartofAccountName' },
    { label: 'COA Number', className: '', key: 'chartofAccount' }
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
      type: 'searchableDropdown',
      name: 'gatewayChannelId',
      label: 'Payment Gateway',
      dataLabel: 'name',
      dataValue: 'id',
      options: gatewayOptions || []
    },
    {
      type: 'searchableDropdown',
      name: 'bankAccountId',
      label: 'Bank Account',
      dataLabel: 'name',
      dataValue: 'id',
      options: bankAccountOptions || []
    }
  ];

  const handleSearchableDropdown = (data, field) => {
    if (field === 'gatewayChannelId') setValue('gatewayCode', data?.code);
  };

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={GATEWAY_ACCOUNT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={GATEWAY_ACCOUNT_LIST}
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

            <CommonModal show={isAdd || isUpdating} size={'lg'}>
              <div>
                <div className="d-flex justify-content-between mb-3">
                  <h3>
                    {' '}
                    {isUpdating ? 'Update' : 'Add'} Payment Gateway & Bank
                    Account Map
                  </h3>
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
                          required={field?.isRequired}
                          // floatingLabel={field?.floatingLabel}
                          errors={errors}
                          {...(field?.type === 'searchableDropdown' && {
                            options: field?.options,
                            //   isClearable: true,
                            onChangeHandler: (data) =>
                              handleSearchableDropdown(data, field?.name),
                            optionMaxWidth: '400px'
                          })}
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

export default GatewayBankAccountMap;

