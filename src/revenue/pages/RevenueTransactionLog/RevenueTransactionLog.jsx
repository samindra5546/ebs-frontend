// --- @revenue module ---
import { BREADCRUMB_TEXT } from '@revenue/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';

const { TITLE_TEXT, TRANSACTION_LOG_TITLE_TEXT } =
  BREADCRUMB_TEXT.transactionLog;

function RevenueTransactionLog() {
  return (
    <AccPageTitle
      motherMenu={TITLE_TEXT}
      activeMenu={TRANSACTION_LOG_TITLE_TEXT}
    />
  );
}

export default RevenueTransactionLog;
