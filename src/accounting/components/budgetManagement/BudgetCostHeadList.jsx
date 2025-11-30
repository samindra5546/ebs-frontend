import React, { Fragment, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
//import { CreateOrUpdateBudgetCostHead } from '../../components/centralconfiguration';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';

const {
  CONFIG_TITLE_TXT,
  BUDGET_COST_HEAD_TXT,
  BUDGET_COST_HEAD_LIST_TXT,
  BUDGET_COST_HEAD_CREATE_TXT
} = BREADCRUMB_TEXT.config;

const BudgetCostHeadSetup = () => {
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

  // ===== Table Headings =====
  const headings = [
    { label: 'SL No', key: 'slNo' },
    { label: 'GL No', key: 'glNo' },
    { label: 'GL Name', key: 'glName' },
    { label: 'Budget Code', key: 'budgetCode' },
    { label: 'Budget Head Name', key: 'budgetHeadName' },
    { label: 'Budget Category', key: 'budgetCategory' },
    { label: 'GL Type', key: 'glType' },
    { label: 'Parent GL', key: 'parentGl' },
    {
      label: 'Status',
      key: 'isActive',
      className: 'text-center',
      render: (value) =>
        value ? (
          <CommonTooltip text="Active">✔️</CommonTooltip>
        ) : (
          <CommonTooltip text="Inactive">❌</CommonTooltip>
        )
    }
  ];

  // ===== Excel Export =====
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const budgetCostHeadExport = API.BudgetCostHeadExport;

  const handleExport = () => {
    const fileName = 'BudgetCostHead';
    downloadExcel(budgetCostHeadExport, searchValues, fileName);
  };

  // ===== Add/Edit Handlers =====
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

  // ===== Fetch Data =====
  const isSearching = useIsSearching(searchValues);
  const { data, isLoading, refetch } = useGET(
    API.getAllBudgetCostHead + `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // ===== Edit =====
  const handleEdit = (item) => {
    setSearchLayout(false);
    setAddBtn(true);
    setEditItem(item);
    setTitle(CRUD_ACTION_TYPE.UPDATE);
  };

  // ===== Delete =====
  const { mutate } = useDelete(API.getDeleteBudgetCostHead, onSuccess);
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

  // ===== Actions =====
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

  // ===== Search Fields =====
  const searchFields = [
    {
      label: 'GL Type',
      name: 'glType',
      type: 'dropdown',
      placeholder: 'Select GL Type',
      options: [], // populate dynamically if needed
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Parent GL',
      name: 'parentGl',
      type: 'dropdown',
      placeholder: 'Select Parent GL',
      options: [],
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'GL',
      name: 'gl',
      type: 'dropdown',
      placeholder: 'Select GL',
      options: [],
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Budget Category',
      name: 'budgetCategory',
      type: 'dropdown',
      placeholder: 'Select Budget Category',
      options: [],
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Budget Head',
      name: 'budgetHead',
      type: 'dropdown',
      placeholder: 'Select Budget Head',
      options: [],
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Active',
      name: 'isActive',
      type: 'status',
      placeholder: 'Select Status'
    }
  ];

  // ===== Render =====
  return (
    <Fragment>
      <PageTitle
        activeMenu={BUDGET_COST_HEAD_LIST_TXT}
        motherMenu={BUDGET_COST_HEAD_TXT}
        pageContent={BUDGET_COST_HEAD_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? BUDGET_COST_HEAD_CREATE_TXT : BUDGET_COST_HEAD_LIST_TXT}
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

            {/* {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateOrUpdateBudgetCostHead
                closebtn={handleCloseForm}
                edititem={editItem}
                title={title}
                refetch={refetch}
              />
            )} */}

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

export default BudgetCostHeadSetup;
