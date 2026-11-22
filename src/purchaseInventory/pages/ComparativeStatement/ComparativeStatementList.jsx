// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import useAccessPermission from '@accounting/hooks/useAccessPermission';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- @purchaseInventory module ---
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';

const ComparativeStatementList = () => {
  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.comparativeStatement;

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader title={LIST} disabledFilter disabledAdd />

            {hasViewPermission ? (
              <div className="card-body">
                {/* Comparative statement content */}
              </div>
            ) : (
              <UnauthorizedError />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ComparativeStatementList;
