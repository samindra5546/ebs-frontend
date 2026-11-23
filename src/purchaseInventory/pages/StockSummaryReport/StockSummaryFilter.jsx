// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';

// --- other modules ---
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';

// --- local ---
import { getSearchFields } from './stockSummaryReport.config';

const StockSummaryFilter = ({ setFields, filtering = {} }) => {
  const { data: warehouseRes } = useGET(API.DROPDOWN_WAREHOUSE, null, true);
  const { data: categoryRes } = useGET(API.PRODUCT_CATEGORY_DROPDOWN, null, true);

  const warehouseOptions = warehouseRes?.data ?? [];
  const categoryOptions = categoryRes?.data ?? [];

  const searchFields = getSearchFields(warehouseOptions, categoryOptions);

  return (
    <CommonFilterFields
      fields={searchFields}
      getSearchFieldsValue={setFields}
      searchValues={filtering}
      refetch={() => {}}
    />
  );
};

export default StockSummaryFilter;
