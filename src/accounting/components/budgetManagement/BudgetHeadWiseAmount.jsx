// --- third-party packages ---
import React, { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';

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
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import AccPageTitle from '../common/AccPageTitle';
import CommonCardHeader from '../common/CommonCardHeader';
import CommonFilterFields from '../common/CommonFilterFields';
import CommonTable from '../common/CommonTable';

const {
  BUDGET_HEAD_TXT,
  BUDGET_HEAD_WISE_AMOUNT_LIST,
  BUDGET_HEAD_WISE_AMOUNT_CREATE
} = BREADCRUMB_TEXT.config;

const BudgetHeadWiseAmount = () => {
  const { data: { data: financialYears = [] } = {} } = useGET(
    API.FiscalYearDropdown
  );

  const { data: { data: categories = [] } = {} } = useGET(
    API.DROPDOWN_FOR_BUDGET_CATEGORY
  );
  const { data: { data: budgetHeads = [] } = {} } = useGET(
    API.DROPDOWN_FOR_BUDGET_HEAD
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

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  // ===== Table Headings =====
  const headings = [
    { label: 'financial Year', key: 'financialYearName' },
    { label: 'Category', key: 'budgetCategoryName' },
    { label: 'Code', key: 'budgetCode' },
    { label: 'Head Name', key: 'budgetHeadName' },
    { label: 'Initial Amount', key: 'initialAmount', render: amountFormatter },
    {
      label: 'Adjusted Amount',
      key: 'adjustedAmount',
      render: amountFormatter
    },
    { label: 'Total Amount', key: 'totalAmount', render: amountFormatter },
    { label: 'Remarks', key: 'remarks' }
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
    navigate(`create`);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setTitle('');
    setEditItem('');
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  function convertSearchValues(searchValues) {
    return {
      financialYearIds: searchValues.financialYearIds?.reduce(
        (acc, item, index) => {
          acc[index] = item.value;
          return acc;
        },
        {}
      ),
      categoryIds: searchValues.categoryIds?.reduce((acc, item, index) => {
        acc[index] = item.value;
        return acc;
      }, {}),
      budgetHeadIds: searchValues.budgetHeadIds?.reduce((acc, item, index) => {
        acc[index] = item.value;
        return acc;
      }, {})
    };
  }

  // ===== Fetch Data =====
  const isSearching = useIsSearching(searchValues);
  const { data, isLoading, refetch } = useGET(
    API.GET_ALL_BUDGET_WISE_AMOUNT +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    convertSearchValues(searchValues),
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // ===== Edit =====

  const handleRedirect = (item) => {};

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

  // ===== Search Fields =====
  const searchFields = [
    {
      label: 'Financial Year',
      name: 'financialYearIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Category',
      options: financialYears.map((c) => ({ label: c.name, value: c.id })),
      defaultAllSelect: true,
      col: { xs: 12, md: 4 }
    },
    {
      label: 'Category',
      name: 'categoryIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Category',
      options: categories.map((c) => ({ label: c.name, value: c.id })),
      defaultAllSelect: true,
      col: { xs: 12, md: 4 }
    },
    {
      label: 'Budget Head',
      name: 'budgetHeadIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Budget Head',
      options: budgetHeads.map((c) => ({ label: c.name, value: c.id })),
      defaultAllSelect: true,
      col: { xs: 12, md: 4 }
    }
  ];

  // ===== Render =====
  return (
    <Fragment>
      <AccPageTitle
        activeMenu={BUDGET_HEAD_WISE_AMOUNT_LIST}
        motherMenu={BUDGET_HEAD_TXT}
        pageContent={BUDGET_HEAD_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={
                addBtn
                  ? BUDGET_HEAD_WISE_AMOUNT_CREATE
                  : BUDGET_HEAD_WISE_AMOUNT_LIST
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

export default BudgetHeadWiseAmount;
