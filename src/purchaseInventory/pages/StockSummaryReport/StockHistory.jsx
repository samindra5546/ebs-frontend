// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { renderQuantity } from '@purchaseInventory/Utils/listRenderers';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { notifyError } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import {
  getHistoryColumns,
  getHistorySearchFields
} from './stockHistory.config';

const SummaryItem = ({ label, value, tone }) => (
  <div className="col-6 col-md-4 col-xl-3 mb-3">
    <div className="text-muted fs-12">{label}</div>
    <div className={`fw-bold ${tone ?? ''}`}>{value ?? '-'}</div>
  </div>
);

/**
 * Stock moves of ONE product (StockReport/MovesHistory), opened from the
 * History button of the Stock Report. The product comes from the route; the
 * warehouse picked on the report arrives in router state as the starting filter.
 */
const StockHistory = () => {
  const { productId } = useParams();
  // Starting filter (the warehouse picked on the report) and the way back: the
  // arrow returns to the report with its saved request and the highlighted row.
  const { myFilters, isDeepNavigation, goBack } = useReportNavigation(
    'stockHistoryPageFilter'
  );
  const { hasViewPermission } = useAccessPermission();
  const { MOTHER_MENU, ACTIVE_MENU, HISTORY } =
    BREADCRUMB_TEXT.stockSummaryReport;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState(
    myFilters?.warehouseId ? { warehouseId: myFilters.warehouseId } : {}
  );
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  useEffect(() => {
    setPage(1);
  }, [searchValues]);

  const handleSearchFieldsValue = (payload) => {
    if (
      payload?.fromDate &&
      payload?.toDate &&
      new Date(payload.fromDate) > new Date(payload.toDate)
    ) {
      notifyError('From Date cannot be after To Date');
      return;
    }
    // Date pickers hand back Date objects; the API expects the serialised form.
    setSearchValues({
      ...payload,
      ...(payload?.fromDate ? { fromDate: formatDate(payload.fromDate) } : {}),
      ...(payload?.toDate ? { toDate: formatDate(payload.toDate) } : {})
    });
  };

  const isSearching = useIsSearching(searchValues);

  const { data: warehouseRes } = useGET(
    API.DROPDOWN_WAREHOUSE,
    null,
    hasViewPermission
  );

  const { data, isLoading, refetch } = useGET(
    `${API.STOCK_REPORT_MOVES_HISTORY}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    { ...searchValues, productId },
    hasViewPermission && Boolean(productId)
  );

  const history = data?.data;
  const rows = history?.rows ?? [];
  // The response carries the TOTAL move count, not a page count.
  const totalRecords = history?.moveCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalRecords / size));

  const columns = useMemo(() => getHistoryColumns(page, size), [page, size]);
  const searchFields = getHistorySearchFields(warehouseRes?.data ?? []);

  if (!hasViewPermission) return <UnauthorizedError />;

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[HISTORY]}
        {...(isDeepNavigation ? { isBackCallback: goBack } : { isBack: true })}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={`Stock History${history?.productName ? ` - ${history.productName}` : ''}`}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledAdd
            />

            {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              <div className="row">
                <SummaryItem label="Product" value={history?.productName} />
                <SummaryItem label="SKU" value={history?.sku} />
                <SummaryItem label="Category" value={history?.categoryName} />
                <SummaryItem
                  label="Sub Category"
                  value={history?.subCategoryName}
                />
                <SummaryItem label="UOM" value={history?.uomName} />
                <SummaryItem
                  label="Warehouse"
                  value={history?.warehouseName ?? 'All warehouses'}
                />
                <SummaryItem
                  label="On Hand"
                  value={history && renderQuantity(history.onHand)}
                />
                <SummaryItem label="Moves" value={history?.moveCount} />
                <SummaryItem
                  label="Total In"
                  value={history && renderQuantity(history.totalIn)}
                  tone="text-success"
                />
                <SummaryItem
                  label="Total Out"
                  value={history && renderQuantity(history.totalOut)}
                  tone="text-danger"
                />
              </div>

              <DataTable
                isLoading={isLoading}
                columns={columns}
                data={rows}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                totalPages={totalPages}
                totalRecords={totalRecords}
                showColFilter={false}
                isHeaderSticky
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StockHistory;
