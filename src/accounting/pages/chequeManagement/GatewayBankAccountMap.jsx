import React, { useState } from 'react';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';

import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';
import * as yup from 'yup';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

import { useUserContext } from '../../../context/UserProvider';
import CommonModal from '../../components/common/CommonModal';

//Requisition
import RequisitionUseGet from '../../../requisition/hooks/useGet';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import useAccessPermission from '../../hooks/useAccessPermission';
import styles from '../chequeManagement/common.module.css';
import useExcelDownload from '../../hooks/use-download-excel';
import CommonInputFields from '../../components/common/CommonInputFields';

const GatewayBankAccountMap = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { GATEWAY_ACCOUNT_LIST, GATEWAY_ACCOUNT, MOTHER_MENU } =
    BREADCRUMB_TEXT.chequeManagement;

  //   const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editableItem, setEditableItem] = useState({});

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  //   const handleExport = () => {
  //     const fileName = 'Gateway ';
  //     downloadExcel(API.USER_BRANCH_EXPORT, searchValues, fileName);
  //   };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    modalClose();
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  //Delete Map
  const { mutate: DeleteMapping } = useDelete(
    API.DELETE_GATEWAY_ACC_MAP,
    onSuccess
  );

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
    handleReset();
  };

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

  //Create Map
  const { mutate: CreateMap, isLoading: mapCreationInProgress } = usePost(
    API.ADD_GATEWAY_ACC_MAP,
    onSuccess
  );

  //Update Map
  const { mutate: UpdateMap, isLoading: updateMapInProgress } = usePut(
    API.UPDATE_GATEWAY_ACC_MAP,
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

  const handleEdit = (data) => {
    console.log(data);
    setEditableItem({
      gatewayChannelId: data?.gatewayChannelId,
      bankAccountId: data?.bankAccountId,
      gatewayCode: data?.gatewayCode,
      id: data?.id
    });

    setIsUpdating(true);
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
      bgColor: 'btn-primary',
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
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={GATEWAY_ACCOUNT} />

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
                      className="btn btn-primary"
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

