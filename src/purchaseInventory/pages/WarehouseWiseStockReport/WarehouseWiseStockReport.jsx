// --- third-party packages ---
import { useMemo, useState } from 'react';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';

// --- local ---
import {
  getWarehouseStockColumns,
  getWarehouseStockSearchFields
} from './warehouseWiseStock.config';

const WarehouseWiseStockReport = () => {
  const { hasViewPermission } = useAccessPermission();
  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.warehouseWiseStockReport;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleSearchFieldsValue = (payload) => {
    setPage(1);
    setSearchValues(payload ?? {});
  };

  const { data: warehouseRes } = useGET(
    API.STOCK_REPORT_LOCATION_DD,
    null,
    hasViewPermission
  );
  const { data: categoryRes } = useGET(
    API.STOCK_REPORT_CATEGORY_DD,
    null,
    hasViewPermission
  );

  const { data, isLoading, refetch } = useGET(
    `${API.STOCK_REPORT_WAREHOUSE_WISE}?PageNumber=${page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const report = data?.data;
  const columns = useMemo(
    () => getWarehouseStockColumns(page, size),
    [page, size]
  );
  const searchFields = getWarehouseStockSearchFields(
    warehouseRes?.data ?? [],
    categoryRes?.data ?? []
  );

  if (!hasViewPermission) return <UnauthorizedError />;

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
              <DataTable
                isLoading={isLoading}
                columns={columns}
                data={report?.data ?? []}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                totalPages={report?.totalPages ?? 1}
                totalRecords={report?.totalRecords ?? 0}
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

export default WarehouseWiseStockReport;
