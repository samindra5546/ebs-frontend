// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { FaList } from 'react-icons/fa';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import chequeMgmtBankAddSchema from '@accounting/components/centralconfiguration/validation/chequeMgmtBankAdd';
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
import {
  CHEQUE_BANK_ACCOUNT,
  CHEQUE_BANK_LIST
} from '@accounting/utilities/pathName';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';
import detectFormChange from '@accounting/utils/detectFormChange';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import styles from './common.module.css';

const BankList = () => {
  const { BANK_LIST, MOTHER_MENU, BANK_INFO } =
    BREADCRUMB_TEXT.chequeManagement;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const navigate = useNavigate();

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Bank Name', className: '', key: 'bankName' },
    { label: 'Bank Short Name', className: '', key: 'bankShortName' },
    { label: 'Swift Code', className: '', key: 'swiftCode' }
    // { label: 'Created Info', className: '', key: 'createdAt' }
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
    reset();
  };

  const handleExport = () => {
    const fileName = 'Bank Info';
    downloadExcel(API.EXCEL_BANK, searchValues, fileName);
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    // clearErrors,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(chequeMgmtBankAddSchema),
    values: {
      bankName: editableItem?.bankName,
      bankShortName: editableItem?.bankShortName,
      swiftCode: editableItem?.swiftCode
    }
  });

  const watchedValues = watch();
  const [isFormChanged, setIsFormChanged] = useState(false);

  useEffect(() => {
    const { id, ...rest } = editableItem;
    const isValueChanged = detectFormChange(watchedValues, rest);
    setIsFormChanged(isValueChanged);
  }, [watchedValues, editableItem]);

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Create Bank
  const addBankEndPint = API.ADD_BANK;
  const { mutate: AddBank, isLoading: addBankInProgress } = usePost(
    addBankEndPint,
    onSuccess
  );

  //Update Bank
  const bankUpdateEndpoint = API.UPDATE_BANK;
  const { mutate: UpdateBank, isLoading: updateBankInProgress } = usePut(
    bankUpdateEndpoint,
    onSuccess
  );

  //Delete Bank
  const bankDeleteEndpoint = API.DEL_BANK;
  const { mutate } = useDelete(bankDeleteEndpoint, onSuccess);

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
      UpdateBank(data);
    } else {
      AddBank(data);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('bankName', editableItem?.bankName);
      setValue('bankShortName', editableItem?.bankShortName);
    } else {
      reset();
    }
  };

  // const handleKeyPress = (event) => {
  //   const inputChar = String.fromCharCode(event.charCode);
  //   const regex = /^[A-Za-z\s]+$/; // Allow letters (A-Z, a-z) and space

  //   if (!regex.test(inputChar)) {
  //     event.preventDefault(); // Prevent input of other characters
  //   }
  // };

  const navigateWithFilter = (item) => {
    navigate(`/${CHEQUE_BANK_ACCOUNT}`, {
      state: {
        filtering: {
          bankId: item?.id
        },
        route: CHEQUE_BANK_LIST
      }
    });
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
    },
    {
      icon: <FaList color="white" size={14} />, // Delete icon
      handler: navigateWithFilter,
      bgColor: 'btn-primary',
      tooltip: 'Details'
    }
  ];

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all bank list
  const { data, isLoading, refetch } = useGET(
    API.BANK_LIST + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={BANK_INFO} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BANK_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // addbtn={addbtn}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true} size={'lg'}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{isUpdating ? `Update` : `Add`} Bank Info</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {fields.map((field, index) => (
                        <CommonInputFields
                          key={index}
                          label={field.label}
                          name={field.name}
                          control={control}
                          type={'text'}
                          errors={errors}
                          placeholder={field.placeholder}
                          required
                        />
                      ))}
                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            !isFormChanged ||
                            addBankInProgress ||
                            updateBankInProgress
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-success"
                          disabled={
                            !isFormChanged ||
                            addBankInProgress ||
                            updateBankInProgress
                          }>
                          {isUpdating ? `Update` : `Submit`}
                        </button>
                      </div>
                    </>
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

export default BankList;

const fields = [
  {
    name: 'bankName',
    label: 'Bank Name',
    placeholder: 'Enter Bank Name'
  },
  {
    name: 'bankShortName',
    label: 'Short Name',
    placeholder: 'Enter Bank Short Name'
  },
  {
    name: 'swiftCode',
    label: 'Swift Code',
    placeholder: 'Enter Swift Code'
  }
];

const searchFields = [
  {
    label: 'Bank Name',
    name: 'bankName',
    type: 'text',
    placeholder: 'Enter Bank Name'
  },
  {
    label: 'Bank Short Name',
    name: 'bankShortName',
    type: 'text',
    placeholder: 'Enter Bank Short Name'
  },
  {
    label: 'Swift Code',
    name: 'SwiftCode',
    type: 'text',
    placeholder: 'Enter Swift Code'
  }
];

