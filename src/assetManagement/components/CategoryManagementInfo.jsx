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
import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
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
import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import accountingAxiosInstance from '../../accounting/utils/accountingAxiosInstance';

const CategoryManagementInfo = () => {
  const { CATEGORY_LIST, MOTHER_MENU, CATEGORY_INFO } =
    BREADCRUMB_TEXT.categoryManagement;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const [editData, setEditData] = useState();

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const navigate = useNavigate();

  const headings = [
    { label: 'Category Name', className: '', key: 'name' },
    {
      label: 'Category Description',
      className: '',
      key: 'description'
    },
    { label: 'Parent Gl Code', className: '', key: 'parentGLId' },
    {
      label: 'Status',
      className: 'w-20 text-center',
      key: 'status',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Inactive" placement="top">
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Active" placement="top">
              ✔️
            </CommonTooltip>
          );
        }
      }
    }
  ];
  const fetchEditData = async (id) => {
    const parentGlIdEndpoint = `${API.GetParentGlById}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);
      console.log('Response---', response?.data.data);
      setEditData(response?.data?.data);
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  const handleEdit = async (data) => {
    const id = data.parentGLId;
    const parentGlIdEndpoint = `${API.GetParentGlById}/${id}`;
    let result;

    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);
      result = response?.data?.data;
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
    const newData = {
      ...data,
      ...result
    };
    data = newData;

    navigate(`update`, { state: { data, mode: 'update' } });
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
    const fileName = 'Category';
    downloadExcel(API.EXCEL_BANK, searchValues, fileName);
  };

  const searchFields = [
    {
      label: 'Category Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Category Name'
    },
    {
      label: 'Status',
      name: 'isActive',
      placeholder: 'Check Status',
      type: 'status'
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

  //Update Bank
  // const bankUpdateEndpoint = API.UPDATE_BANK;
  // const { mutate: UpdateBank, isLoading: updateBankInProgress } = usePut(
  //   bankUpdateEndpoint,
  //   onSuccess
  // );

  //Delete Category
  const categoryDeleteEndPoint = API.DEL_CATEGORY;
  const { mutate: deleteCategory, isLoading: Loading } = useDelete(
    categoryDeleteEndPoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteCategory(id);
        }
      });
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

  // Get all Category list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.CATEGORY_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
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

