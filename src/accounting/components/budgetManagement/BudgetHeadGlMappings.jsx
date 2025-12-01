import React, { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdDelete, MdModeEditOutline, MdArrowForward, MdVisibility } from 'react-icons/md';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';

import CommonCardHeader from '../common/CommonCardHeader';
import CommonFilterFields from '../common/CommonFilterFields';
import CommonTable from '../common/CommonTable';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';

import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';
import GLListModal from './GLListModal';

const {
  BUDGET_HEAD_GL_MAPPING_LIST,
  BUDGET_HEAD_GL_MAPPING_CREATE,
  BUDGET_HEAD_GL_MAPPING_TXT
} = BREADCRUMB_TEXT.config;

const BudgetHeadGLMapping = () => {

  // ===== Dropdowns =====
  const { data: { data: financialYears = [] } = {} } = useGET(API.DROPDOWN_FOR_FINANCIAL_YEAR);

  const { data: { data: categories = [] } = {} } = useGET(API.DROPDOWN_FOR_BUDGET_CATEGORY);

  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const navigate = useNavigate();

  const [showGLModal, setShowGLModal] = useState(false);

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  // ===== Table Headings =====
  const headings = [
    { label: 'Financial Year', key: 'financialYearName' },
    { label: 'Category', key: 'budgetCategoryName' },
    { label: 'Budget Head', key: 'budgetHeadName' },
    { label: 'GL Code', key: 'chartOfAccountCode' },
    { label: 'GL Name', key: 'chartOfAccountName' }
  ];

  // ===== Excel Export =====
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const exportApi = API.BudgetHeadGLMappingExport;

  const handleExport = () => {
    const fileName = 'BudgetHeadGLMapping';
    downloadExcel(exportApi, searchValues, fileName);
  };

  // ===== Add/Edit Handlers =====
  const handleAddBtn = () => {
    setAddBtn(true);
    navigate(`/budget-head-gl-mapping-create`, {
      state: { route: '/budget-head-gl-mapping' }
    });
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
  };

  // ===== Transform searchValues to backend format =====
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
    API.GET_ALL_BUDGET_HEAD_GL_MAPPING +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    convertSearchValues(searchValues),
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // ===== Delete =====
  const { mutate } = useDelete(API.DeleteBudgetHeadGLMapping, onSuccess);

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

  // ===== Search Fields =====
  const searchFields = [
    {
      label: 'Financial Year',
      name: 'financialYearId',
      type: 'dropdown',
      placeholder: 'Select Financial Year',
      options: financialYears,
      dataLabel: 'name',
      dataValue: 'id'
    },
    {
      label: 'Category',
      name: 'categoryIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Category',
      options: categories.map((c) => ({ label: c.name, value: c.id }))
    }
  ];

  // ===== Render =====
  return (
    <Fragment>
      <PageTitle
        activeMenu={BUDGET_HEAD_GL_MAPPING_LIST}
        motherMenu={BUDGET_HEAD_GL_MAPPING_TXT}
        pageContent={BUDGET_HEAD_GL_MAPPING_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={
                addBtn
                  ? BUDGET_HEAD_GL_MAPPING_CREATE
                  : BUDGET_HEAD_GL_MAPPING_LIST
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

export default BudgetHeadGLMapping;
