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
import { API as AccountingAPI } from '../../accounting/api/endpoints';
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

const UnitOfMeasurementInfo = () => {
  const { UNIT_OF_MEASUREMENT_LIST, MOTHER_MENU, UNIT_OF_MEASUREMENT_INFO } =
    BREADCRUMB_TEXT.unitOfManagement;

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
    { label: 'Unit Of Measurement Name', className: '', key: 'name' },
    {
      label: 'Unit Of Measurement Description',
      className: '',
      key: 'description'
    },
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

  const handleEdit = async (data) => {
    const id = data.subsidiaryGLId;
    const subsidiaryGlIdEndpoint = `${AccountingAPI.GetChartOfAccountById}/${id}`;
    let result;

    try {
      const response = await accountingAxiosInstance.get(
        subsidiaryGlIdEndpoint
      );
      result = response?.data?.data;
    } catch (error) {}
    const accountNo = result.accountNo;
    const accName = result.accName;
    const newData = {
      ...data,
      accountNo,
      accName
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
      label: 'Unit Of Measurement Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Unit Of Measurement Name'
    },
    {
      label: 'Status',
      name: 'isActive',
      placeholder: 'Check Status',
      type: 'status'
    }
  ];

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Delete Unit Of Measurement
  const unitOfMeasurementEndPoint = API.DEL_UNIT_OF_MEASUREMENT;
  const { mutate: deleteUnitOfMeasurement, isLoading: Loading } = useDelete(
    unitOfMeasurementEndPoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteUnitOfMeasurement(id);
        }
      });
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

  // Get all Unit Of Measurement list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.UNIT_OF_MEASUREMENT_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues
  );

  return (
    <>
      <PageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={UNIT_OF_MEASUREMENT_INFO}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={UNIT_OF_MEASUREMENT_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // addbtn={addbtn}
              handleExport={handleExport}
              // enableExport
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

export default UnitOfMeasurementInfo;

