import React, { Fragment, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';

import UnauthorizedError from '../../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../../constants/PermissionComponentCode';
import { deleteConfirmation } from '../../../../flight/helpers/swalConfirmations';
import { API } from '../../../api/endpoints';
import { CreateorUpdateFinancialCenter } from '../../../components/centralconfiguration';
import CommonCardHeader from '../../../components/common/CommonCardHeader';
import CommonFilterFields from '../../../components/common/CommonFilterFields';
import CommonTable from '../../../components/common/CommonTable';
import CommonTooltip from '../../../components/common/CommonTooltip';
import useDelete from '../../../hooks/use-delete';
import useExcelDownload from '../../../hooks/use-download-excel';
import useGET from '../../../hooks/use-get.hook';
import useAccessPermission from '../../../hooks/useAccessPermission';
import useIsSearching from '../../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';

const {
  CONFIG_TITLE_TXT,
  FINANCIAL_CENTER_TXT,
  FINANCIAL_CENTER_LIST_TXT,
  FINANCIAL_CENTER_CREATE_TXT
} = BREADCRUMB_TEXT.config;

const FinancialCenter = () => {
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [editItem, setEditItem] = useState();
  const [title, setTitle] = useState();

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Financial Center Code', className: '', key: 'financialCenterCode' },
    { label: 'Financial Center Name', className: '', key: 'financialCenterName' },
    { label: 'Description', className: '', key: 'description' },
    {
      label: 'Status',
      className: 'text-center',
      key: 'isActive',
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
    `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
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

  const FinancialCenterDeleteApiEndpoint = API.getDeleteFinancialCenter;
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

  const searchFields = [
    {
      label: 'Financial Center Code',
      name: 'financialCenterCode',
      type: 'text',
      placeholder: 'Enter Financial Center Code'
    },
    {
      label: 'Financial Center Name',
      name: 'financialCenterName',
      type: 'text',
      placeholder: 'Enter Financial Center Name'
    },
    {
      label: 'Status',
      name: 'Status',
      type: 'status',
      placeholder: 'Select Status'
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={FINANCIAL_CENTER_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={FINANCIAL_CENTER_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? FINANCIAL_CENTER_CREATE_TXT : FINANCIAL_CENTER_LIST_TXT}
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
