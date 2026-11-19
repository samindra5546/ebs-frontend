// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';

// --- @purchaseInventory module ---
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';

const QuotationList = () => {
  const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.quotation;

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />
    </>
  );
};

export default QuotationList;
