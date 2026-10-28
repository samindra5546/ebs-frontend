// --- third-party packages ---
import React, { Fragment, useState } from 'react';
import {
  MdDelete,
  MdModeEditOutline,
  MdArrowForward,
  MdVisibility
} from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { CreateOrUpdateBudgetHead } from '@accounting/components/centralconfiguration';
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

// --- local ---
import AccPageTitle from '../common/AccPageTitle';
import CommonCardHeader from '../common/CommonCardHeader';
import CommonFilterFields from '../common/CommonFilterFields';
import CommonTable from '../common/CommonTable';
import CommonTooltip from '../common/CommonTooltip';
import GLListModal from './GLListModal';

const { BUDGET_HEAD_TXT, BUDGET_HEAD_LIST_TXT, BUDGET_HEAD_CREATE_TXT } =
  BREADCRUMB_TEXT.config;

const BudgetHeadList = () => {
  const { data: { data: categories = [] } = {} } = useGET(
    API.DROPDOWN_FOR_BUDGET_CATEGORY
  );
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [editItem, setEditItem] = useState();
  const [title, setTitle] = useState();
  const [budgetHeadId, setBudgetHeadId] = useState(null);
  const navigate = useNavigate();
  const [showGLModal, setShowGLModal] = React.useState(false);
  const [highlightedRow, setHighlightedRow] = React.useState(null);

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const drillIdFromQuery = params.get('drillId');
  // ===== Table Headings =====
  const headings = [
    { label: 'Code', key: 'code' },
    { label: 'Head Name', key: 'headName' },
    { label: 'Category', key: 'categoryName' },
    { label: 'Remarks', key: 'remarks' },
    {
      label: 'Status',
      key: 'status',
      className: 'text-center',
      render: (value) =>
        value ? (
          <CommonTooltip text="Active">✔️</CommonTooltip>
        ) : (
          <CommonTooltip text="Inactive">❌</CommonTooltip>
        )
    }
  ];

  const { data: editData } = useGET(
    `${API.BUDGET_GL_MAPPINGS_BY_BUDGET_HEAD}`,
    { budgetHeadId },
    !!budgetHeadId
  );

  const glList = editData?.data?.glList ?? [];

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
    API.GET_ALL_BUDGET_HEAD +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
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

  const handleRedirect = (item) => {
    navigate(`/budget-head-gl-mappings/create/${item.id}`, {
      state: { route: '/budget-head-list', drillId: item.id }
    });
  };

  React.useEffect(() => {
    if (drillIdFromQuery) {
      setHighlightedRow(Number(drillIdFromQuery));

      const timeout = setTimeout(() => setHighlightedRow(null), 10000);
      return () => clearTimeout(timeout);
    }
  }, [drillIdFromQuery]);

  const handleView = (item) => {
    setBudgetHeadId(item.id);
    setShowGLModal(true);
  };

  // ===== Delete =====
  const { mutate } = useDelete(API.DeleteBudgetHead, onSuccess);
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
      icon: <MdVisibility color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-success',
      tooltip: 'View',
      componentCode: AccountingComponentCode.Delete
    },
    {
      icon: <MdArrowForward color="var(--btn-secondary-text)" size={16} />,
      handler: handleRedirect,
      bgColor: 'btn-secondary',
      tooltip: 'Mapping',
      componentCode: AccountingComponentCode.Update
    },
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

  // ===== Search Fields =====
  const searchFields = [
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code'
    },
    {
      label: 'Head Name',
      name: 'headName',
      type: 'text',
      placeholder: 'Enter Head Name'
    },
    {
      label: 'Category',
      name: 'category',
      type: 'dropdown',
      placeholder: 'Select Category',
      options: categories, // populate dynamically
      dataLabel: 'name',
      dataValue: 'id'
    },
    {
      label: 'Remarks',
      name: 'remarks',
      type: 'text',
      placeholder: 'Enter Remarks'
    },
    {
      label: 'Status',
      name: 'status',
      type: 'status',
      placeholder: 'Select Status'
    }
  ];

  const fields = [
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code',
      isRequired: true
    },
    {
      label: 'Head Name',
      name: 'headName',
      type: 'text',
      placeholder: 'Enter Head Name',
      isRequired: true
    },
    {
      label: 'Category',
      name: 'category',
      type: 'dropdown',
      placeholder: 'Select Category',
      options: categories, // populate dynamically
      dataLabel: 'name',
      dataValue: 'id',
      isRequired: true
    },
    {
      label: 'Remarks',
      name: 'remarks',
      type: 'text',
      placeholder: 'Enter Remarks',
      isRequired: false
    },
    {
      label: 'Status',
      name: 'status',
      type: 'status',
      placeholder: 'Select Status'
    }
  ];

  // ===== Render =====
  return (
    <Fragment>
      <AccPageTitle
        activeMenu={BUDGET_HEAD_LIST_TXT}
        motherMenu={BUDGET_HEAD_TXT}
        pageContent={BUDGET_HEAD_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? BUDGET_HEAD_CREATE_TXT : BUDGET_HEAD_LIST_TXT}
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
              <CreateOrUpdateBudgetHead
                closebtn={handleCloseForm}
                edititem={editItem}
                title={title}
                refetch={refetch}
                fields={fields}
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
                  highlightedRow={highlightedRow}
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
      <GLListModal
        show={showGLModal}
        handleClose={() => setShowGLModal(false)}
        glList={glList}
      />
    </Fragment>
  );
};

export default BudgetHeadList;

