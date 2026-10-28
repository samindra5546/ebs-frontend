// --- third-party packages ---
import React, { Fragment, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { CreateorUpdateFinancialCenter } from '@accounting/components/centralconfiguration';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { CRUD_ACTION_TYPE } from '@accounting/utils/crudActionTypes';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const {
  CONFIG_TITLE_TXT,
  FINANCIAL_CENTER_TXT,
  FINANCIAL_CENTER_LIST_TXT,
  FINANCIAL_CENTER_CREATE_TXT,
  FINANCIAL_CENTER_UPDATE_TXT
} = BREADCRUMB_TEXT.config;

const FinancialCenter = () => {
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});

  const [editItem, setEditItem] = useState();
  const [title, setTitle] = useState();

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Financial Center Code', className: '', key: 'code' },
    { label: 'Financial Center Name', className: '', key: 'name' },
    // { label: 'Email', className: '', key: 'email' },
    {
      label: 'Status',
      className: 'text-center',
      key: 'status',
      render: (value) =>
        value === false ? (
          <CommonTooltip text={'Inactive'}>❌</CommonTooltip>
        ) : (
          <CommonTooltip text={'Active'}>✔️</CommonTooltip>
        )
    }
  ];

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const financialCenterExport = API.FinancialCenterExport;

  const handleExport = () => {
    const fileName = 'FinancialCenter';
    downloadExcel(financialCenterExport, searchValues, fileName);
  };

  const handleAddBtn = () => {
    setAddBtn(true);
    setTitle('');
    setEditItem('');
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setTitle('');
    setEditItem('');
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.getallFinancialCenter +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const handleEdit = (item) => {
    setSearchLayout(false);
    setAddBtn(true);
    setEditItem(item);
    setTitle(CRUD_ACTION_TYPE.UPDATE);
  };

  const FinancialCenterDeleteApiEndpoint = API.DeleteFinancialCenter;
  const { mutate } = useDelete(FinancialCenterDeleteApiEndpoint, onSuccess);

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

  const searchFields = [
    {
      label: 'Search Text',
      name: 'SearchText',
      type: 'text',
      placeholder: 'Search by name'
    },
    {
      label: 'Status',
      name: 'status',
      type: 'status',
      isClearable: true
    }
  ];

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={FINANCIAL_CENTER_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={FINANCIAL_CENTER_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={
                addBtn
                  ? editItem
                    ? FINANCIAL_CENTER_UPDATE_TXT
                    : FINANCIAL_CENTER_CREATE_TXT
                  : FINANCIAL_CENTER_LIST_TXT
              }
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              disabledFilter={!hasViewPermission}
              addbtn={addBtn}
              disabledAdd={!hasAddPermission}
              handleExport={handleExport}
              enableExport={hasDownloadPermission}
              excelIsLoading={excelLoading}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateorUpdateFinancialCenter
                closebtn={handleCloseForm}
                edititem={editItem}
                title={title}
                refetch={refetch}
              />
            )}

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
    </Fragment>
  );
};

export default FinancialCenter;

