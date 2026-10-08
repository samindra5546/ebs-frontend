// --- third-party packages ---
import { Fragment, useCallback, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CreateSubsidiaryGL from '@accounting/components/centralconfiguration/subsidiary-gl/CreateSubsidiaryGL';
import UpdateByModalSubGl from '@accounting/components/centralconfiguration/subsidiary-gl/UpdateByModalSubGl';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonModal from '@accounting/components/common/CommonModal';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { exportToExcel } from '@accounting/utils/exportToExcel';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const { CONFIG_TITLE_TXT, SUB_GL_TXT, SUB_GL_LIST_TXT, SUB_GL_CREATE_TXT } =
  BREADCRUMB_TEXT.glModule;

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
    header: 'Is Contra',
    accessorKey: 'isContraGL',
    enableColumnFilter: true,
    enableGlobalFilter: false,
    // The API may not send this yet: no value shows '-', a real boolean shows
    // Yes / No.
    cell: (info) => {
      const value = info.getValue();
      if (value === true) return 'Yes';
      if (value === false) return 'No';
      return '-';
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
    size: 150,
    header: 'Contra For',
    accessorKey: 'contraGlForName',
    enableColumnFilter: true,
    filterFn: 'customFilter',
    cell: (info) => info.getValue() || '-',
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

  const columns = commonColumns;

  const apiListData = data?.data ?? [];

  const tableData = apiListData;

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // delete api call
  const { mutate: deleteChartOfAccount, isLoading: isDeleteLoading } =
    useDelete(API.DeleteChartOfAccount, onSuccess);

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
        // Same display rule as the table columns: no value yet shows '-'.
        'Is Contra':
          obj?.isContraGL === true
            ? 'Yes'
            : obj?.isContraGL === false
              ? 'No'
              : '-',
        'Contra For': obj?.contraGlForName || '-',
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

  const handleDelete = async (item) => {
    if (!item?.id || isDeleteLoading) return;

    const confirmation = await checkForConfirmation({
      msg: "You won't be able to revert this!",
      isWarning: true,
      confirmButtonText: 'Yes, delete it!'
    });

    if (confirmation) {
      deleteChartOfAccount(item?.id);
    }
  };

  const fetchEditData = async (id) => {
    const parentGlIdEndpoint = `${API.GetChartOfAccountById}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);
      // console.log(response?.data?.data);
      setEditData(response?.data?.data);
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Error fetching data from API'
      );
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
      isShow: () => true,
      disableHandler: () => isDeleteLoading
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
              title={`${List_TXT}`}
              handleAdd={handleAddBtn}
              disabledAdd={!hasAddPermission}
              disabledFilter
              handleExport={handleExport}
              excelIsLoading={isLoading}
              enableExport={hasDownloadPermission}
            />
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

      {/*-------------------- create --------------------*/}
      <CommonModal
        show={addBtn && hasAddPermission}
        onClose={handleCloseBtn}
        size={'xl'}>
        <CreateSubsidiaryGL
          isPrivate={isPrivate}
          title={Create_TXT}
          closeBtn={handleCloseBtn}
          refetch={refetch}
        />
      </CommonModal>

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
