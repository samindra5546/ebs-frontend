// --- third-party packages ---
import React, { useEffect, useMemo, useState } from 'react';
import { BsEye } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';

// --- local ---
import {
  getColumns,
  getSearchFields,
  toCustomerOptions,
  toIsoOrNull
} from './AssetDisposal.config';
import useDisposalEnumOptions from './useDisposalEnumOptions';

const AssetDisposal = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetDisposal;

  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const methodOptions = useDisposalEnumOptions(
    API.ASSET_DISPOSAL_METHOD_DROPDOWN,
    hasViewPermission
  );
  const paymentTypeOptions = useDisposalEnumOptions(
    API.ASSET_SALE_PAYMENT_TYPE_DROPDOWN,
    hasViewPermission
  );

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission && searchLayout
  );

  const { data: customerRes } = useAccountingGET(
    ACCOUNTING_API.CUSTOMER_DD,
    null,
    hasViewPermission && searchLayout
  );
  const customerOptions = useMemo(
    () => toCustomerOptions(customerRes?.data),
    [customerRes]
  );

  const handleSearchFieldsValue = (payload) => {
    setSearchValues({
      ...payload,
      ...(payload?.DisposalDateFrom
        ? { DisposalDateFrom: toIsoOrNull(payload.DisposalDateFrom) }
        : {}),
      ...(payload?.DisposalDateTo
        ? { DisposalDateTo: toIsoOrNull(payload.DisposalDateTo) }
        : {})
    });
  };

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.ASSET_DISPOSAL_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const handleAddBtn = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  const handleDetails = (row) => {
    navigate('details', { state: { data: row, mode: 'view' } });
  };

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleDetails,
      bgColor: 'btn-success',
      tooltip: 'Details',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    }
  ];

  const columns = useMemo(
    () => getColumns({ page, size, methodOptions, paymentTypeOptions }),
    [page, size, methodOptions, paymentTypeOptions]
  );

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
                fields={getSearchFields({
                  assetGroupOptions: assetGroupRes?.data ?? [],
                  methodOptions,
                  paymentTypeOptions,
                  customerOptions
                })}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <DataTable
                  isLoading={isLoading}
                  columns={columns}
                  data={data?.data?.data ?? []}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  showColFilter={false}
                  isHeaderSticky
                />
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

export default AssetDisposal;
