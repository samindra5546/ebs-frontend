// --- third-party packages ---
import React, { useEffect, useMemo, useState } from 'react';
import { BsArrowLeft, BsEye, BsPlusLg } from 'react-icons/bs';
import { MdFilterList } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { toIsoOrNull } from '../AssetDisposal/AssetDisposal.config';
import OtherCostEntryModal from './components/OtherCostEntryModal';

const toNumber = (value) => {
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

const dash = (value) =>
  value === null || value === undefined || value === '' ? '-' : value;

const amountColumn = (header, key) => ({
  header,
  id: key,
  accessorFn: (row) => toNumber(row?.[key]),
  cell: ({ getValue }) => amountFormatter(getValue()),
  meta: { align: 'right' }
});

const getColumns = ({ page, size, showAsset }) => [
  {
    header: 'SL',
    id: 'sl',
    size: 50,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    header: 'Transaction Date',
    accessorKey: 'transDate',
    cell: ({ getValue }) => dash(formatDate(getValue())),
    meta: { align: 'center' }
  },
  {
    header: 'Voucher No',
    accessorKey: 'voucherDocumentNumber',
    cell: ({ getValue }) => dash(getValue())
  },
  ...(showAsset
    ? [
        {
          header: 'Asset',
          id: 'asset',
          accessorFn: (row) =>
            [row?.assetName, row?.assetCode && `(${row.assetCode})`]
              .filter(Boolean)
              .join(' '),
          cell: ({ getValue }) => dash(getValue())
        }
      ]
    : []),
  amountColumn('Installation', 'totalInstallationCost'),
  amountColumn('Carrying', 'totalCarryingCost'),
  amountColumn('Other', 'totalOtherCost'),
  amountColumn('Total', 'totalCost'),
  {
    header: 'Units',
    id: 'numberOfUnits',
    accessorFn: (row) => toNumber(row?.numberOfUnits),
    meta: { align: 'center' }
  },
  {
    header: 'Remarks',
    accessorKey: 'remarks',
    cell: ({ getValue }) => dash(getValue())
  },
  {
    header: 'Created By',
    accessorKey: 'createdByName',
    cell: ({ row, getValue }) => (
      <div>
        <div>{dash(getValue())}</div>
        {row.original?.createdDate && (
          <small className="text-muted">
            {formatDate(row.original.createdDate)}
          </small>
        )}
      </div>
    )
  }
];

const searchFields = [
  {
    label: 'Search',
    name: 'search',
    type: 'text',
    placeholder: 'Asset code, name or voucher no'
  },
  { label: 'Transaction Date From', name: 'transDateFrom', type: 'datePicker' },
  { label: 'Transaction Date To', name: 'transDateTo', type: 'datePicker' }
];

const AssetOtherCostHistory = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const asset = location.state?.data ?? {};
  const assetId = asset?.id;

  const { hasViewPermission } = useAccessPermission();
  const { hasPermission: canAddCost } = useAccessPermission(
    AccountingComponentCode.UpdateIndividualAssetCost
  );

  const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.assetRegistration;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [selectedEntryId, setSelectedEntryId] = useState(null);

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const handleSearchFieldsValue = (payload) => {
    setSearchValues({
      ...payload,
      ...(payload?.transDateFrom
        ? { transDateFrom: toIsoOrNull(payload.transDateFrom) }
        : {}),
      ...(payload?.transDateTo
        ? { transDateTo: toIsoOrNull(payload.transDateTo) }
        : {})
    });
  };

  const isSearching = useIsSearching(searchValues);

  const params = useMemo(
    () => ({
      ...searchValues,
      ...(assetId ? { assetRegistrationId: assetId } : {})
    }),
    [searchValues, assetId]
  );

  const { data, isLoading, refetch } = useGET(
    API.ASSET_OTHER_COST_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    params,
    hasViewPermission
  );

  const columns = useMemo(
    () => getColumns({ page, size, showAsset: !assetId }),
    [page, size, assetId]
  );

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: (row) => setSelectedEntryId(row?.id),
      bgColor: 'btn-success',
      tooltip: 'Details',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    }
  ];

  const handleAddCost = () => {
    navigate('/asset-registration/other-cost', {
      state: { data: asset, mode: 'update' }
    });
  };

  const toggleFilters = () => {
    if (searchLayout) refetch();
    setSearchLayout((open) => !open);
  };

  const title = assetId
    ? `Additional Cost History — ${[
        asset?.assetName,
        asset?.assetCode && `(${asset.assetCode})`
      ]
        .filter(Boolean)
        .join(' ')}`
    : 'Additional Cost History';

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={['Cost History']}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">{title}</h4>
              <div className="d-flex gap-2">
                {hasViewPermission && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm d-inline-flex align-items-center gap-2"
                    onClick={toggleFilters}
                    aria-expanded={searchLayout}>
                    <MdFilterList size={18} />
                    {searchLayout ? 'Close Filters' : 'Filters'}
                  </button>
                )}
                {assetId && canAddCost && (
                  <button
                    type="button"
                    className="btn btn-success btn-sm d-inline-flex align-items-center gap-2"
                    onClick={handleAddCost}>
                    <BsPlusLg size={14} /> Add Cost
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-info btn-sm d-inline-flex align-items-center gap-2"
                  onClick={() => navigate(-1)}>
                  <BsArrowLeft size={18} /> Back
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                  onClick={() => navigate('/asset-registration')}>
                  <BsArrowLeft size={18} /> Back to List
                </button>
              </div>
            </div>

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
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

      <OtherCostEntryModal
        entryId={selectedEntryId}
        onClose={() => setSelectedEntryId(null)}
      />
    </>
  );
};

export default AssetOtherCostHistory;
