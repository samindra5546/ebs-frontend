import React, { Fragment, useState, useEffect } from 'react';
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

const {
  BUDGET_HEAD_GL_MAPPING_LIST,
  BUDGET_HEAD_GL_MAPPING_CREATE,
  BUDGET_HEAD_GL_MAPPING_TXT
} = BREADCRUMB_TEXT.config;

const BudgetHeadGLMapping = () => {

  // ===== Dropdowns =====
  const { data: { data: budgetHeads = [] } = {} } = useGET(API.DROPDOWN_FOR_BUDGET_HEAD);

  const { data: coaResp } = useGET(`${API.GET_CHART_OF_ACCOUNTS}?allowedTransaction=A&getAll=true&isActive=true`);
  const coaOptions =
    coaResp?.data?.map((c) => ({
      label: c?.accountNo && c?.accName ? `${c.accountNo} - ${c.accName}` : c?.accName || c?.accountNo,
      value: c?.id
    })) ?? [];

  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const navigate = useNavigate();

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  // ===== Table Headings =====
  const headings = [
    { label: 'Budget Code', key: 'budgetCode' },
    { label: 'Budget Head', key: 'budgetHeadName' },
    { label: 'GL Name', key: 'chartOfAccountName' },
    { label: 'GL Number', key: 'chartOfAccountNo' },
    { label: 'Remarks', key: 'remarks' }
  ];

  // ====================
  // EXCEL EXPORT
  // ====================
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const exportApi = API.BudgetHeadGLMappingExport;

  const handleExport = () => {
    downloadExcel(exportApi, searchValues, 'BudgetHeadGLMapping');
  };

  // ====================
  // Add & Close Button
  // ====================
  const handleAddBtn = () => {
    setAddBtn(true);
    navigate(`/budget-head-gl-mapping-create`, {
      state: { route: '/budget-head-gl-mapping' }
    });
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
  };

  // ====================
  // SEARCH VALUE TRANSFORM
  // ====================
  function convertSearchValues(searchValues) {
    return {
      chartOfAccountIds: searchValues.chartOfAccountIds?.reduce((acc, item, index) => {
        acc[index] = item.value;
        return acc;
      }, {}),
      budgetHeadIds: searchValues.budgetHeadIds?.reduce((acc, item, index) => {
        acc[index] = item.value;
        return acc;
      }, {})
    };
  }

  // ====================
  // SEARCH LOGIC
  // ====================
  const isSearching = useIsSearching(convertSearchValues(searchValues));

  useEffect(() => {
    if (isSearching) setPage(1); // reset to page 1 when searching
  }, [isSearching]);

  const queryParams = {
    ...convertSearchValues(searchValues),
    PageNumber: page,
    PageSize: size
  };

  // ====================
  // FETCH MAIN DATA
  // ====================
  const { data, isLoading, refetch } = useGET(
    API.GET_ALL_BUDGET_GL_MAPPINGS,
    queryParams,
    hasViewPermission
  );

  // ====================
  // DELETE HANDLER
  // ====================
  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate } = useDelete(API.DeleteBudgetHeadGLMapping, onSuccess);

  const handleDelete = (item) => {
    const id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) mutate(id);
      });
    }
  };

  // ====================
  // SEARCH FIELDS
  // ====================
  const searchFields = [
    {
      label: 'Budget Head',
      name: 'budgetHeadIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Budget Head',
      options: budgetHeads.map((c) => ({ label: c.name, value: c.id })),
      defaultAllSelect: true,
    },
    {
      label: 'Chart Of Accounts',
      name: 'chartOfAccountIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Chart of Accounts',
      options: coaOptions,
      defaultAllSelect: true,
    }
  ];

  // ====================
  // RENDER
  // ====================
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
