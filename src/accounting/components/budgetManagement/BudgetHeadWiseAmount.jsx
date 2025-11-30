import React, { Fragment, useState} from 'react';
import { useNavigate } from 'react-router-dom';
import { MdDelete, MdModeEditOutline, MdArrowForward , MdVisibility} from 'react-icons/md';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import { CreateOrUpdateBudgetHead } from '../../components/centralconfiguration';
import CommonCardHeader from '../common/CommonCardHeader';
import CommonFilterFields from '../common/CommonFilterFields';
import CommonTable from '../common/CommonTable';
import CommonTooltip from '../common/CommonTooltip';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';
import GLListModal from './GLListModal';

const {
  BUDGET_HEAD_TXT,
  BUDGET_HEAD_WISE_AMOUNT_LIST,
  BUDGET_HEAD_CREATE_TXT
} = BREADCRUMB_TEXT.config;

const BudgetHeadWiseAmount = () => {

  const {data: { data: financialYears = [] } = {}} = useGET(API.DROPDOWN_FOR_FINANCIAL_YEAR);
  
  const {data: { data: categories = [] } = {}} = useGET(API.DROPDOWN_FOR_BUDGET_CATEGORY);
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
    { label: 'Category', key: 'budgetCategoryName' },
    { label: 'Code', key: 'budgetCode' },
    { label: 'Head Name', key: 'budgetHeadName' },
    { label: 'Initial Amount', key: 'initialAmount' },
    { label: 'Adjusted Amount', key: 'adjustedAmount' },
    { label: 'Total Amount', key: 'totalAmount' },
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
    navigate(`/budget-head-wise-amount-create`, { state: { route: '/budget-head-wise-amount' } });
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
      financialYearId: searchValues.financialYearId,
      categoryIds: searchValues.categoryIds?.reduce((acc, item, index) => {
        acc[index] = item.value;
        return acc;
      }, {})
    };
  }

  // ===== Fetch Data =====
  const isSearching = useIsSearching(searchValues);
  const { data, isLoading, refetch } = useGET(
    API.GET_ALL_BUDGET_WISE_AMOUNT + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    convertSearchValues(searchValues),
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // ===== Edit =====

  const handleRedirect = (item)=> {
    
  }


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
      name: 'financialYearId',
      type: 'dropdown',
      placeholder: 'Select Category',
      options: financialYears,      // populate dynamically
      dataLabel: 'name',
      dataValue: 'id'
    },
    {
      label: 'Category',
      name: 'categoryIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Category',
      options: categories.map(c=> ({label: c.name, value: c.id})),      // populate dynamically

    },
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
      options: categories,      // populate dynamically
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
      <PageTitle
        activeMenu={BUDGET_HEAD_WISE_AMOUNT_LIST}
        motherMenu={BUDGET_HEAD_TXT}
        pageContent={BUDGET_HEAD_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? BUDGET_HEAD_CREATE_TXT : BUDGET_HEAD_WISE_AMOUNT_LIST}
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
