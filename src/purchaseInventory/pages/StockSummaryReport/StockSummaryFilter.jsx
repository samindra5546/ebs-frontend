import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import useGET from '@accounting/hooks/use-get.hook';

import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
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
