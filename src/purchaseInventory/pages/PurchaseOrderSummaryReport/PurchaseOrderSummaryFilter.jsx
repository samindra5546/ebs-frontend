// --- @purchaseInventory module ---
import { validateRequiredDateRange } from '@purchaseInventory/Utils/documentFormHelpers';

// --- other modules ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { notifyError } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import { getSearchFields } from './purchaseOrderSummaryReport.config';

const PurchaseOrderSummaryFilter = ({ setFields, filtering = {} }) => {
  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    true
  );

  const supplierOptions = supplierRes?.data ?? [];

  /**
   * The date range is mandatory here, and `CommonFilterFields` has no required
   * support — it just submits whatever is filled. So the rule is enforced on
   * submit: block and explain, rather than firing a request the API rejects.
   *
   * `CommonFilterFields` also auto-submits once on mount with empty values;
   * that is silently ignored (no toast) so the screen doesn't open with an
   * error the user never caused.
   */
  const handleSubmit = (payload) => {
    const isInitialAutoSubmit = !payload?.startDate && !payload?.endDate;

    const rangeError = validateRequiredDateRange(
      payload?.startDate,
      payload?.endDate
    );

    if (rangeError) {
      if (!isInitialAutoSubmit) notifyError(rangeError);
      return;
    }

    setFields({
      ...payload,
      startDate: formatDate(payload.startDate),
      endDate: formatDate(payload.endDate)
    });
  };

  return (
    <CommonFilterFields
      fields={getSearchFields(supplierOptions)}
      getSearchFieldsValue={handleSubmit}
      searchValues={filtering}
      refetch={() => {}}
    />
  );
};

export default PurchaseOrderSummaryFilter;
