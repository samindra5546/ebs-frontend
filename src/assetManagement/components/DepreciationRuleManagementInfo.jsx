import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdRemoveRedEye } from 'react-icons/md';

import AccPageTitle from '../../accounting/components/common/AccPageTitle';
import CommonTable from '../../accounting/components/common/CommonTable';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import UnauthorizedError from '../../common/pages/Error/UnauthorizedError';
import useAccessPermission from '../../accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '../../constants/PermissionComponentCode';

//CRUD HOOKS
import { API } from '../api/endPoint';
import { BREADCRUMB_TEXT } from '../Utils/breadcrumbText';
import useGET from '../hooks/use-get.hook';
import useIsSearching from '../hooks/useIsSearching';

const DepreciationRuleManagementInfo = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, DEPRECIATION_RULE_INFO, DEPRECIATION_RULE_LIST } =
    BREADCRUMB_TEXT.depreciationRuleManagement;

  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // Closing the filter (X button) clears any applied filter so the list
  // unfilters and the panel reopens empty. The Clear button already resets
  // via CommonFilterFields.
  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  // Filter dropdown sources. Fetched on the ASSET base URL.
  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission
  );
  const { data: fiscalYearRes } = useGET(
    API.FINANCIAL_YEAR_DROPDOWN,
    null,
    hasViewPermission
  );

  const assetGroupOptions = assetGroupRes?.data ?? [];
  const fiscalYearOptions = fiscalYearRes?.data ?? [];

  const statusRender = (value) =>
    value === false ? (
      <CommonTooltip text="Inactive" placement="top">
        ❌
      </CommonTooltip>
    ) : (
      <CommonTooltip text="Active" placement="top">
        ✔️
      </CommonTooltip>
    );

  const headings = [
    { label: 'Rule ID', key: 'ruleCode' },
    { label: 'Rule Name', key: 'ruleName' },
    { label: 'Asset Group', key: 'assetGroupName' },
    { label: 'Method', key: 'depreciationMethodName' },
    { label: 'Useful Life', key: 'usefulLife', className: 'text-center' },
    { label: 'Posting Type', key: 'postingTypeName' },
    { label: 'Fiscal Year', key: 'fiscalYearName' },
    {
      label: 'Status',
      key: 'isActive',
      className: 'w-20 text-center',
      render: statusRender
    }
  ];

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
      label: 'Asset Group',
      name: 'AssetGroupId',
      type: 'dropdown',
      options: assetGroupOptions,
      dataLabel: 'assetGroupName',
      dataValue: 'id',
      placeholder: 'Select Asset Group'
    },
    {
      label: 'Fiscal Year',
      name: 'FiscalYearId',
      type: 'dropdown',
      options: fiscalYearOptions,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Select Fiscal Year'
    }
  ];

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all Depreciation Rules
  const { data, isLoading, refetch } = useGET(
    API.DEPRECIATION_RULE_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={DEPRECIATION_RULE_INFO}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={DEPRECIATION_RULE_LIST}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {/*...................... Filter Component  ......................*/}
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
                    data={data?.data}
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
