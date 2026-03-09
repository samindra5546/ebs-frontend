import { Fragment, useCallback, useState } from 'react';

//import components
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import CreateOrUpdateSubsidiaryGL from '../../components/centralconfiguration/subsidiary-gl/CreateOrUpdateSubsidiaryGL';
import UpdateByModalSubGl from '../../components/centralconfiguration/subsidiary-gl/UpdateByModalSubGl';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonModal from '../../components/common/CommonModal';
import DataTable from '../../components/common/DataTable/DataTable';

//API endpoint
import { API } from '../../api/endpoints';

// hooks
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';

import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';
import AccPageTitle from '../../components/common/AccPageTitle';

const { CONFIG_TITLE_TXT, SUB_GL_TXT, SUB_GL_LIST_TXT, SUB_GL_CREATE_TXT } =
  BREADCRUMB_TEXT.glModule;

function SubsidiaryGL({ isPrivate = false }) {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  // const [includeHeadOffice, setIncludeHeadOffice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  // const [page, setPage] = useState(1);
  // const [size, setSize] = useState(10);
  const [editData, setEditData] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [filteredData, setFilteredData] = useState([]);

  // const handleHeadOffice = () => {
  //   setIncludeHeadOffice((prev) => !prev);
  // };

  const handleFilteredDataChange = useCallback((data) => {
    setFilteredData(data);
    // console.log('Filtered Data:', data);
  }, []);

  // Get All Parent GL data
  const {
    data,
    isLoading: subLoading,
    refetch
  } = useGET(
    `${API.GetChartOfAccount_subGL}${isPrivate ? '?HasPrivateFilter=true' : ''}`,
    null,
    hasViewPermission
  );

  const commonColumns = [
    // {
    //   header: '',
    //   accessorKey: 'accNameNav',
    //   size: 50,
    //   enableSorting: false,
    //   enableGlobalFilter: false,
    //   enableColumnFilter: false,
    //   rowBg: (original) =>
    //     original?.isReconGL ? 'var(--table-row-muted-bg)' : ''
    // },
    {
      header: 'Name',
      accessorKey: 'accName',
      size: 250,
      enableColumnFilter: true,
      filterFn: 'customFilter',
      rowBg: (original) =>
        original?.isReconGL ? 'var(--table-row-muted-bg)' : ''
    },
    {
      header: 'Code',
      accessorKey: 'accountNo',
      enableColumnFilter: true,
      filterFn: 'customFilter'
    },
    {
      header: 'Type',
      accessorKey: 'accTypeName',
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 100
    },
    {
      header: 'Branch',
      accessorKey: 'branchName',
      enableColumnFilter: true,
      filterFn: 'customFilter'
    },
    {
      header: 'Currency',
      accessorKey: 'currencyCode',
      enableColumnFilter: true,
      filterFn: 'customFilter',
      meta: { align: 'center' },
      size: 100
    },
    {
      size: 100,
      header: 'Parent GL',
      accessorKey: 'accParent',
      enableColumnFilter: true,
      filterFn: 'customFilter'
    },
    {
      size: 100,
      header: 'Is Recon',
      accessorKey: 'isReconGL',
      enableColumnFilter: true,
      enableGlobalFilter: false,
      cell: (info) => {
        let value = info.getValue();
        if (value) {
          return 'Yes';
        } else {
          return 'No';
        }
      },
      filterFn: 'selectorFilter',
      meta: {
        align: 'center',
        filterType: 'select',
        filterOptions: [
          { value: '', label: '-- Select --' },
          { value: true, label: 'Yes' },
          { value: false, label: 'No' }
        ]
      }
    },
    {
      size: 100,
      header: 'Recon For',
      accessorKey: 'reconGlForName',
      enableColumnFilter: true,
      filterFn: 'customFilter',
      meta: { align: 'center' }
    },
    {
      size: 100,
      accessorKey: 'accStatus',
      enableColumnFilter: true,
      enableGlobalFilter: false,
      filterFn: 'selectorFilter',
      header: 'Status',
      cell: (info) => {
        let value = info.getValue();
        if (value) {
          return '🟢 Active';
        } else {
          return '🔴 In Active';
        }
      },
      meta: {
        align: 'center',
        filterType: 'select',
        filterOptions: [
          { value: '', label: '-- Select --' },
          { value: true, label: 'Active' },
          { value: false, label: 'In Active' }
        ]
      }
    }
  ];

  // const headOfficeColumn = {
  //   header: 'Branch',
  //   accessorKey: 'branchName',
  //   enableColumnFilter: true,
  //   filterFn: filterByColumn
  // };

  // const columns = useMemo(() => {
  //   let columnsToReturn = [...commonColumns];
  //   if (includeHeadOffice) {
  //     columnsToReturn.splice(5, 0, headOfficeColumn);
  //   }
  //   return columnsToReturn;
  // }, [includeHeadOffice]);

  const columns = commonColumns;

  const apiListData = data?.data ?? [];

  const tableData = apiListData;

  // const tableData = useMemo(() => {
  //   let dataToReturn = [...apiListData];
  //   if (!includeHeadOffice) {
  //     dataToReturn = dataToReturn.filter(
  //       (item) => item?.branchCode.toString() !== '000'
  //     );
  //   }
  //   return dataToReturn;
  // }, [includeHeadOffice, apiListData]);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // delete api call
  const { mutate: deleteChartOfAccount, isLoading: Loading } = useDelete(
    API.DeleteChartOfAccount,
    onSuccess
  );

  const handleExport = () => {
    const transformProperties = (obj) => {
      return {
        // AccountNo: obj?.accNo,
        'GL Name': obj?.accName,
        'GL Code': obj?.accountNo,
        'GL Type': obj?.accTypeName,
        Currency: obj?.currencyCode,
        // ...(includeHeadOffice && { Branch: obj?.branchName }),
        'Parent GL Code': obj?.accParent,
        'Is Recon GL': obj?.isReconGL === true ? 'Yes' : 'No',
        'Recon GL For': obj?.reconGLFor,
        Status: obj?.accStatus === true ? 'Active' : 'Inactive'
      };
    };
    exportToExcel(
      filteredData,
      'General Ledger',
      setIsLoading,
      transformProperties,
      true
    );
  };

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditData({});
  };

  const handleCloseModal = () => {
    setEditData({});
    setShowModal(false);
  };

  const handleEdit = (item) => {
    if (!hasUpdatePermission) return;
    fetchEditData(item?.id);
    setShowModal((old) => !old);
    setAddBtn(false);
  };

  const handleDelete = (item) => {
    if (item?.id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteChartOfAccount(item?.id);
        }
      });
    }
  };

  const fetchEditData = async (id) => {
    const parentGlIdEndpoint = `${API.GetChartOfAccountById}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);
      // console.log(response?.data?.data);
      setEditData(response?.data?.data);
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => true
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => true
    }
  ];

  const Create_TXT = isPrivate
    ? `Private ${SUB_GL_CREATE_TXT}`
    : SUB_GL_CREATE_TXT;
  const List_TXT = isPrivate ? `Private ${SUB_GL_LIST_TXT}` : SUB_GL_LIST_TXT;

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={isPrivate ? 'Private General Ledger' : SUB_GL_TXT}
        motherMenu={isPrivate ? 'Audit' : CONFIG_TITLE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? `${Create_TXT}` : `${List_TXT}`}
              addbtn={addBtn}
              handleAdd={handleAddBtn}
              disabledAdd={!hasAddPermission}
              handleClose={handleCloseBtn}
              disabledFilter
              handleExport={handleExport}
              excelIsLoading={isLoading}
              enableExport={hasDownloadPermission}
            />
            {/*-------------------- only create --------------------*/}
            {addBtn && hasAddPermission && (
              <CreateOrUpdateSubsidiaryGL
                isPrivate={isPrivate}
                closeBtn={handleCloseBtn}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <>
                  {/* <div className="d-flex pe-3 align-items-center justify-content-end">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="val-includeHeadOffice"
                      name="val-includeHeadOffice"
                      checked={includeHeadOffice}
                      onChange={handleHeadOffice}
                    />
                    <label
                      className="col-form-label ps-3"
                      htmlFor="val-includeHeadOffice">
                      Include Head Office
                    </label>
                  </div> */}

                  <DataTable
                    columns={columns}
                    data={tableData ?? []}
                    isTree={false}
                    actionIcons={actionIcons}
                    isLoading={subLoading}
                    onFilteredDataChange={handleFilteredDataChange}
                    canPaginate={false}
                    showColFilter={hasViewPermission}
                    showColVisibilitySetting
                    isHeaderSticky
                    isRowVirtualized
                    isColumnVirtualized
                    autoFillWidth
                    allColMinSize={20}
                    rowClassName={(original) => {
                      const c = [];
                      if (original?.isReconGL) c.push('fst-italic');
                      // if (original?.isParent?.toLowerCase() === 'p')
                      //   c.push('fw-bold');
                      return c.join(' ');
                    }}
                  />
                </>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>

      {/*-------------------- update --------------------*/}
      <CommonModal show={showModal} onClose={handleCloseModal} size={'xl'}>
        <UpdateByModalSubGl
          isPrivate={isPrivate}
          refetch={refetch}
          editData={editData}
          onClose={handleCloseModal}
        />
      </CommonModal>
    </Fragment>
  );
}

export default SubsidiaryGL;

