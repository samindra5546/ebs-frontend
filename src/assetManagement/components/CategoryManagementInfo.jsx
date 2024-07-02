import React, { useState } from 'react';
// import PageTitle from '../../flight/components/SharedLayouts';
import { BREADCRUMB_TEXT } from '../Utils/breadcrumbText';
import CommonTable from '../../accounting/components/common/CommonTable';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import { MdModeEditOutline, MdClose, MdDelete } from 'react-icons/md';
import CommonModal from '../../accounting/components/common/CommonModal';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
// import chequeMgmtBankAddSchema from '../../components/centralconfiguration/validation/chequeMgmtBankAdd';
// import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonFilterFields from '../../accounting/components/common/CommonModal';
import { notifySuccess } from '../../flight/components/SharedLayouts/Toaster';

//CRUD HOOKS
import { API } from '../api/endPoint';
import useExcelDownload from '../hooks/use-download-excel';
import useIsSearching from '../hooks/useIsSearching';
import useDelete from '../hooks/use-delete';
import usePost from '../hooks/use-post.hook';
import useGET from '../hooks/use-get.hook';
import usePut from '../hooks/use-put.hook';

import styles from './common.module.css';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { useNavigate } from 'react-router-dom';

const CategoryManagementInfo = () => {
  const { CATEGORY_LIST, MOTHER_MENU, CATEGORY_INFO } =
    BREADCRUMB_TEXT.categoryManagement;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const navigate = useNavigate();

  const headings = [
    { label: 'Category Name', className: '', key: 'categoryName' },
    {
      label: 'Category Description',
      className: '',
      key: 'categoryDescription'
    },
    { label: 'Parent Gl Code', className: '', key: 'parentGlCode' }
    // { label: 'Created Info', className: '', key: 'createdAt' }
  ];

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
  };

  const handleAddBtn = () => {
    setIsAdd(true);
    navigate(`create`, {
      state: { data: {}, mode: 'create' }
    });
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  const handleExport = () => {
    const fileName = 'Bank';
    downloadExcel(API.EXCEL_BANK, searchValues, fileName);
  };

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
    }
  ];

  const {
    register,
    handleSubmit,
    reset,
    // control,
    setValue,
    // clearErrors,
    formState: { errors }
  } = useForm({
    // resolver: yupResolver(chequeMgmtBankAddSchema),
    // defaultValues: {
    //   isActive: true
    // },
    values: {
      bankName: editableItem?.bankName,
      bankShortName: editableItem?.bankShortName
    }
  });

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
  const { mutate, isLoading: Loading } = useDelete(
    bankDeleteEndpoint,
    onSuccess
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
      bgColor: 'btn-primary',
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
    }
  ];

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all bank list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.BANK_LIST + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues
  );

  return (
    <>
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={CATEGORY_INFO} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CATEGORY_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // addbtn={addbtn}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
              refetch={refetch}
            />
            {/*...................... Modal Form ......................*/}
            {/* {isAdd && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>Add Category Info</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-bankName">
                          Category Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-bankName"
                            name="val-bankName"
                            placeholder="New Bank"
                            {...register('bankName')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bankName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-bankShortName">
                          Category Description
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-bankShortName"
                            name="val-bankShortName"
                            placeholder="Enter Bank Short Name"
                            {...register('bankShortName')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bankShortName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={addBankInProgress || updateBankInProgress}>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={addBankInProgress || updateBankInProgress}>
                          Save
                        </button>
                      </div>
                    </>{' '}
                  </form>
                </div>
              </CommonModal>
            )} */}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryManagementInfo;

