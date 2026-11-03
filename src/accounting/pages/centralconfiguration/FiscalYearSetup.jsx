// --- third-party packages ---
import React, { Fragment, useState } from 'react';
import { BiSolidFoodMenu } from 'react-icons/bi';
import { MdModeEditOutline } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { CreateOrUpdateFiscal } from '@accounting/components/centralconfiguration/fiscal/create-or-update-fiscal.component';
import RetainedList from '@accounting/components/centralconfiguration/fiscal/RetainedList';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
// import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { formatDateWithMonth } from '@accounting/utilities/acc_dateFormatter';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import formatDate from '@accounting/utils/formatDate';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const { CONFIG_TITLE_TXT, FISCAL_TXT, FISCAL_LIST_TXT, FISCAL_CREATE_TXT } =
  BREADCRUMB_TEXT.config;

const FiscalYearSetup = () => {
  const [searchValues, setSearchValues] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [show, setShow] = useState(false);

  const fiscalExport = API.FinancialExport;
  const [fiscalData, setFiscalData] = useState(null);
  const [isUpdateMode, setIsUpdateMode] = useState(false);

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Financial Year Name', className: 'w-25 ', key: 'name' },
    {
      label: 'Start Date',
      className: 'w-25',
      key: 'fromDate',
      render: (value) => {
        if (value) {
          return formatDateWithMonth(value);
        }
      }
    },
    {
      label: 'End Date',
      className: 'w-25',
      key: 'toDate',
      render: (value) => {
        if (value) {
          return formatDateWithMonth(value);
        }
      }
    },
    {
      label: 'Status',
      className: 'w-20 text-center',
      key: 'isEffective',
      // Only an explicit `false` is Inactive, as before - a missing value reads Active.
      render: (value) => (
        <span
          className={`odoo-badge ${value === false ? 'odoo-badge--muted' : 'odoo-badge--success'}`}>
          {value === false ? 'Inactive' : 'Active'}
        </span>
      )
    }
  ];

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetAllFiscalYear +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    {
      ...searchValues,
      FromDate: formatDate(searchValues?.FromDate),
      ToDate: formatDate(searchValues?.ToDate)
    },
    hasViewPermission
  );

  // All Functionality
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleExport = () => {
    const fileName = 'FiscalYearList';
    downloadExcel(fiscalExport, searchValues, fileName);
  };

  const handleAddBtn = () => {
    setAddBtn(true);
    setIsUpdateMode(false);
    setFiscalData(null);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setFiscalData(null);
    setIsUpdateMode(false);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
    setFiscalData(null);
  };

  const handleEdit = (item) => {
    setAddBtn(true);
    setIsUpdateMode(true);
    setFiscalData(item);
    setSearchLayout(false);
  };

  const handleRetainedList = (item) => {
    setFiscalData(item);
    setShow(true);
  };

  //delete api call
  // const onSuccess = (message) => {
  //   notifySuccess(message);
  //   refetch();
  // };

  // const fiscalDeleteEndpoint = API.DeleteFiscalYear;
  // const { mutate: fiscalYearDelete, isLoading: Loading } = useDelete(
  //   fiscalDeleteEndpoint,
  //   onSuccess
  // );

  // const handleDelete = (item) => {
  //   if (item?.id) {
  //     deleteConfirmation().then((result) => {
  //       if (result.isConfirmed) {
  //         fiscalYearDelete(item?.id);
  //       }
  //     });
  //   }
  // };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      tooltip: 'Edit',
      handler: handleEdit,
      bgColor: 'btn-warning',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <BiSolidFoodMenu color="white" size={16} />,
      tooltip: 'List',
      handler: handleRetainedList,
      bgColor: 'btn-success',
      componentCode: AccountingComponentCode.RetainedGL
    }
    // {
    //   icon: <MdDelete color="white" size={16} />, // Delete icon
    //   tooltip: 'Delete',
    //   handler: handleDelete,
    //   bgColor: 'btn-danger'
    // }
  ];

  const searchFields = [
    {
      label: 'Fiscal Year Name',
      name: 'Name',
      type: 'dropdown',
      asyncOptionsUrl: API.FiscalYearDropdown,
      dataLabel: 'name',
      dataValue: 'name',
      placeholder: 'Financial Year Name'
    },
    {
      label: 'Start Date',
      name: 'FromDate',
      type: 'date',
      placeholder: 'Start Date'
    },
    {
      label: 'End Date',
      name: 'ToDate',
      type: 'date',
      placeholder: 'End Date'
    },
    {
      label: 'Status',
      name: 'IsEffective',
      type: 'status',
      placeholder: 'Select status'
    }
  ];

  const getSearchValues = (data) => {
    const queryData = {
      ...data,
      FromDate: formatDate(data?.FromDate),
      ToDate: formatDate(data?.ToDate)
    };
    setSearchValues(queryData);
  };

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={FISCAL_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={FISCAL_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? FISCAL_CREATE_TXT : FISCAL_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              setEdititem={setFiscalData}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateOrUpdateFiscal
                id={isUpdateMode}
                data={fiscalData}
                closeBtn={handleCloseForm}
                refetch={refetch}
              />
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={getSearchValues}
                refetch={refetch}
                searchValues={searchValues}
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
                  action
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>

      <RetainedList tableData={fiscalData} show={show} setShow={setShow} />
    </Fragment>
  );
};

export default FiscalYearSetup;
