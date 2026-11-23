// --- third-party packages ---
import { useMemo, useState } from 'react';
import { MdRemoveRedEye } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { validateDateRange } from '@purchaseInventory/Utils/documentFormHelpers';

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
import { notifyError } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import {
  QUOTATION_STATUS_TILES,
  buildQuotationColumns,
  getQuotationSearchFields
} from './quotationSetup.constants';
import QuotationStatusTiles from './QuotationStatusTiles';

const QuotationList = () => {
  const navigate = useNavigate();
  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.quotation;

  const [searchLayout, setSearchLayout] = useState(false);
  const [filters, setFilters] = useState({});
  // The tile whose status filters the list; null = every quotation.
  const [statusKey, setStatusKey] = useState(null);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const activeTile = QUOTATION_STATUS_TILES.find(
    (tile) => tile.key === statusKey
  );

  const { data: statusCountRes, refetch: refetchStatusCount } = useGET(
    API.QUOTATION_STATUS_COUNT,
    null,
    hasViewPermission
  );

  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    hasViewPermission
  );

  // Status filter hidden for now: the same dropdown the RFQ list's filter uses.
  // const { data: statusRes } = useGET(
  //   API.DROPDOWN_RFQ_STATUS,
  //   null,
  //   hasViewPermission
  // );

  const {
    data: listRes,
    isLoading,
    refetch
  } = useGET(
    `${API.LIST_QUOTATION}?PageNumber=${page}&PageSize=${size}${
      activeTile ? `&Status=${activeTile.id}` : ''
    }`,
    filters,
    hasViewPermission
  );

  const handleTileClick = (key) => {
    // Clicking the active tile again clears it, back to the full list.
    setStatusKey(key === statusKey ? null : key);
    // A tile replaces a Filters search (they never combine).
    setFilters({});
    setPage(1);
  };

  // A real search replaces the tile; opening the panel also "submits" its
  // empty defaults once, which must not throw away a tile the user picked.
  const handleSearchValues = (values) => {
    const rangeError = validateDateRange(values?.fromDate, values?.toDate);
    if (rangeError) {
      notifyError(rangeError);
      return;
    }

    // Date pickers hand back Date objects; the API expects the serialised form.
    const payload = {
      ...values,
      ...(values?.fromDate ? { fromDate: formatDate(values.fromDate) } : {}),
      ...(values?.toDate ? { toDate: formatDate(values.toDate) } : {})
    };

    const next = Object.fromEntries(
      Object.entries(payload).filter(
        ([, value]) => value !== '' && value !== null && value !== undefined
      )
    );
    setFilters(next);
    if (Object.keys(next).length > 0) setStatusKey(null);
  };

  const columns = useMemo(
    () => buildQuotationColumns({ page, size }),
    [page, size]
  );

  // The row object travels in router state (no ids in the URL).
  const handleView = (row) => navigate('entry', { state: { data: row } });

  const actionIcons = [
    {
      icon: <MdRemoveRedEye size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    }
  ];

  const handleRefetch = () => {
    refetch();
    refetchStatusCount();
  };

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={handleRefetch}
              disabledFilter={!hasViewPermission}
              disabledAdd
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={getQuotationSearchFields({
                  supplierOptions: supplierRes?.data ?? []
                  // statusOptions: statusRes?.data ?? []
                })}
                getSearchFieldsValue={handleSearchValues}
                searchValues={filters}
                refetch={refetch}
                setSearchPage={setPage}
              />
            )}

            {hasViewPermission ? (
              <>
                {!searchLayout && (
                  <div className="card-body pb-0">
                    <QuotationStatusTiles
                      counts={statusCountRes?.data}
                      activeKey={statusKey}
                      onClick={handleTileClick}
                    />
                  </div>
                )}
                <div className="card-body">
                  <DataTable
                    columns={columns}
                    data={listRes?.data?.data ?? []}
                    isLoading={isLoading}
                    actionIcons={actionIcons}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    totalPages={listRes?.data?.totalPages}
                    totalRecords={listRes?.data?.totalRecords}
                    isHeaderSticky={true}
                    testId="quotation-list"
                  />
                </div>
              </>
            ) : (
              <UnauthorizedError />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default QuotationList;
