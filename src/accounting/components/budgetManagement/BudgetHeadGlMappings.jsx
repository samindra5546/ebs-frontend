// --- third-party packages ---
import React, { Fragment, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import usePostQuery from '@accounting/hooks/use-post-query.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';

const {
  BUDGET_HEAD_GL_MAPPING_LIST,
  BUDGET_HEAD_GL_MAPPING_CREATE,
  BUDGET_HEAD_GL_MAPPING_TXT
} = BREADCRUMB_TEXT.config;

const BudgetHeadGLMapping = () => {
  // ===== Dropdowns =====
  const { data: { data: budgetHeads = [] } = {} } = useGET(
    API.DROPDOWN_FOR_BUDGET_HEAD
  );

  const { data: coaResp } = useGET(
    `${API.GlCode}?allowedTransaction=A&getAll=true&isActive=true`
  );
  const coaOptions =
    coaResp?.data?.map((c) => ({
      label:
        c?.accountNo && c?.accName
          ? `${c.accountNo} - ${c.accName}`
          : c?.accName || c?.accountNo,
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
    navigate(`/budget-head-gl-mappings/create`, {
      state: { route: '/budget-head-gl-mappings' }
    });
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
  };

  // ====================
  // SEARCH VALUE TRANSFORM
  // ====================
  // Plain ARRAYS, not the index-keyed objects this used to build
  // (`{ 0: id, 1: id }`). That shape existed only because axios serialises it
  // into the `ids[0]=..&ids[1]=..` query string ASP.NET binds arrays from - in
  // a JSON body it is an object, and the model binder would read no ids at all,
  // so the filter would silently do nothing.
  //
  // `?.` is kept on both: an unselected filter stays `undefined` rather than
  // becoming `[]`, which is what `useIsSearching` (a plain truthiness check, and
  // `[]` is truthy) relies on to tell "nothing selected" from "filtering".
  // JSON.stringify drops undefined keys, so they never reach the body.
  function convertSearchValues(searchValues) {
    return {
      chartOfAccountIds: searchValues.chartOfAccountIds?.map(
        (item) => item?.value
      ),
      budgetHeadIds: searchValues.budgetHeadIds?.map((item) => item?.value)
    };
  }

  // ====================
  // SEARCH LOGIC
  // ====================
  const isSearching = useIsSearching(convertSearchValues(searchValues));

  useEffect(() => {
    if (isSearching) setPage(1); // reset to page 1 when searching
  }, [isSearching]);

  // The POST request BODY - filters and paging together. Was a query string
  // while this endpoint was a GET.
  // camelCase per the documented contract:
  //   { pageNumber, pageSize, chartOfAccountIds: [], budgetHeadIds: [] }
  // The PascalCase `PageNumber`/`PageSize` were a leftover from the query-string
  // era. ASP.NET's JSON binder is case-insensitive by default so they may well
  // have bound anyway, but matching the contract is free and does not depend on
  // that setting staying on.
  const requestBody = {
    ...convertSearchValues(searchValues),
    pageNumber: page,
    pageSize: size
  };

  // ====================
  // FETCH MAIN DATA
  // ====================
  // POST, but still a read: `usePostQuery` is useQuery with a POST fetcher, so
  // paging/filter changes refetch on their own and `refetch` still works for
  // the delete handler below. See use-post-query.hook.js.
  const { data, isLoading, refetch } = usePostQuery(
    API.GET_ALL_BUDGET_GL_MAPPINGS,
    requestBody,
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
      defaultAllSelect: true
    },
    {
      label: 'Chart Of Accounts',
      name: 'chartOfAccountIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Chart of Accounts',
      options: coaOptions,
      defaultAllSelect: true
    }
  ];

  // ====================
  // RENDER
  // ====================
  return (
    <Fragment>
      <AccPageTitle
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

