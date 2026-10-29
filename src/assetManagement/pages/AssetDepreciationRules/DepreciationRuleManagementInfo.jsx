// --- third-party packages ---
import React, { useEffect, useMemo, useState } from 'react';
import { MdRemoveRedEye } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import {
  SortableLabel,
  nextSort,
  sortRows
} from '@assetManagement/Utils/tableSort';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import amountFormatter from '@accounting/utils/other-text';

const formatRate = (value) =>
  value === null || value === undefined || value === ''
    ? ''
    : amountFormatter(value);

const SORTABLE_COLUMNS = [
  { label: 'Rule ID', key: 'ruleCode' },
  { label: 'Rule Name', key: 'ruleName' },
  { label: 'Asset Group', key: 'assetGroupName' },
  { label: 'Method', key: 'depreciationMethodName' },
  {
    label: 'Depreciation Rate (in %)',
    key: 'depreciationRate',
    render: formatRate
  },
  { label: 'Financial Year', key: 'financialYearName' }
];

const DepreciationRuleManagementInfo = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.depreciationRuleManagement;

  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [sort, setSort] = useState({ key: '', direction: '' });

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission
  );

  const { data: financialYearRes } = useGET(
    API.FINANCIAL_YEAR_DROPDOWN,
    null,
    hasViewPermission
  );

  const assetGroupOptions = assetGroupRes?.data ?? [];
  const financialYearOptions = financialYearRes?.data ?? [];

  const handleSort = (key) => setSort((current) => nextSort(current, key));

  const headings = SORTABLE_COLUMNS.map(({ label, key, render }) => ({
    key,
    render,
    label: (
      <SortableLabel
        label={label}
        sortKey={key}
        sort={sort}
        onSort={handleSort}
      />
    )
  }));

  const handleAddBtn = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  const handleDetails = (row) => {
    navigate('details', { state: { data: row, mode: 'view' } });
  };

  const actionIcons = [
    {
      icon: <MdRemoveRedEye color="white" size={16} />,
      handler: handleDetails,
      bgColor: 'btn-primary',
      tooltip: 'Details',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.View
    }
  ];

  const searchFields = [
    {
      label: 'Search',
      name: 'Search',
      type: 'text',
      placeholder: 'Search'
    },
    {
      label: 'Asset Group',
      name: 'AssetGroupId',
      isSearchable: true,
      options: assetGroupOptions,
      dataLabel: 'assetGroupName',
      dataValue: 'id',
      optionMaxWidth: '100%',
      isClearable: true
    },
    {
      label: 'Financial Year',
      name: 'FinancialYearId',
      type: 'dropdown',
      options: financialYearOptions,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Select Financial Year'
    }
  ];

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.LIST + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const tableData = useMemo(() => {
    const pageData = data?.data;
    if (!Array.isArray(pageData?.data)) return pageData;
    return { ...pageData, data: sortRows(pageData.data, sort) };
  }, [data, sort]);

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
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
                <div className="dep-rules-table">
                  <CommonTable
                    headings={headings}
                    data={tableData}
                    isLoading={isLoading}
                    actionIcons={actionIcons}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    refetch={refetch}
                  />
                </div>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DepreciationRuleManagementInfo;
