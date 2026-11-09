// --- third-party packages ---
import React, { useEffect, useRef, useState } from 'react';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams
} from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import {
  isPostedVoucher,
  postedVoucherBlockedAlert
} from '@accounting/components/GLmodule/Helpers365/postedVoucherGuard';
import Journals from '@accounting/components/GLmodule/Journals/index.jsx';
import useGET from '@accounting/hooks/use-get.hook';
import { VOUCHER_TEMPLATE } from '@accounting/utilities/pathName';
// import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { isEmptyObject } from '@accounting/utils/commonFunc';

const JVentry = () => {
  // const {
  //   glModule: { CONFIG_TITLE_TXT },
  //   accPayable: { TITLE_TEXT, SUPPLIER_TITLE_TEXT },
  //   accReceivable: { TITLE_TEXT: CUSTOMER_TITLE, CUSTOMER_TITLE_TEXT },
  //   chequeManagement: { MOTHER_MENU },
  //   voucher: { VOUCHER_ENTRY_TXT, VOUCHER_TITLE_TXT }
  // } = BREADCRUMB_TEXT;

  // const locationMenuMap = new Map([
  //   ['/jv-entry', 'JV Invoice'],
  //   ['/customer-invoice', `${CUSTOMER_TITLE_TEXT} Invoice`],
  //   ['/supplier-invoice', `${SUPPLIER_TITLE_TEXT} Invoice`],
  //   ['/bank-payment', 'Bank Invoice'],
  //   ['/voucher-entry', VOUCHER_ENTRY_TXT]
  // ]);

  // const titleMenuMap = new Map([
  //   ['/jv-entry', CONFIG_TITLE_TXT],
  //   ['/customer-invoice', CUSTOMER_TITLE],
  //   ['/supplier-invoice', TITLE_TEXT],
  //   ['/bank-payment', MOTHER_MENU],
  //   ['/voucher-entry', VOUCHER_TITLE_TXT]
  // ]);

  const whatIsMyPath = (pathname) => {
    const index = pathname.lastIndexOf('/');
    return index > 0 ? pathname.substring(0, index) : pathname;
  };

  // const getMenuName = ({ pathname, MapToCheck }) => {
  //   const basePath = whatIsMyPath(pathname);
  //   return MapToCheck.get(basePath) || null;
  // };

  const location = useLocation();
  const { id: invoiceId } = useParams();
  const navigate = useNavigate();

  const { pathname, state = {} } = location || {};

  const handleBackNavigation = () => {
    navigate('/voucher-list', { state: { ...state } });
  };

  const [searchParams] = useSearchParams();
  const isTemplateEdit = !invoiceId && !!searchParams.get('templateId');
  const handleTemplateBackNavigation = () => navigate(`/${VOUCHER_TEMPLATE}`);

  const [initialData, setInitialData] = useState({});

  const {
    data: invoiceEditData,
    refetch: invoiceDataRefetch,
    loading: invoiceEditDataLoading
  } = useGET(
    `${API?.GetModuleWiseTransactionById}/${invoiceId}`,
    {},
    !!invoiceId
  );

  useEffect(() => {
    setInitialData(invoiceEditData?.data ?? {});
  }, [invoiceEditData]);

  /**
   * The voucher list routes a POSTED row to the narration-only modal, never
   * here - so the only way to reach this full editor with posted data is by
   * typing or sharing the URL (`/voucher-list/<posted-id>`). The backend
   * refuses such an update, but nothing on the frontend used to: the form
   * mounted fully editable, letting someone change amounts and only find out
   * on submit.
   *
   * Read straight off the fetched response rather than `initialData`, which is
   * one render behind (it is populated by the effect above).
   */
  const isPosted = isPostedVoucher(invoiceEditData?.data);
  const postedAlertShown = useRef(false);

  useEffect(() => {
    if (!isPosted || postedAlertShown.current) return;

    // Latched: the alert is a one-way exit, and any re-render (or a refetch)
    // must not stack a second dialog on top of it.
    postedAlertShown.current = true;

    postedVoucherBlockedAlert().then(handleBackNavigation);
  }, [isPosted]);

  const resetInvoiceData = (isEdit) => {
    setInitialData({});
    // navigate(whatIsMyPath(pathname));
    isEdit ? handleBackNavigation() : navigate(whatIsMyPath(pathname));
  };

  // No id = create (`/single-voucher`), titled like batch voucher's
  // "Voucher / Batch Voucher"; with an id it is the voucher-list edit.
  const documentNumber = invoiceEditData?.data?.documentNumber;
  const documentSuffix = documentNumber ? ' / ' + documentNumber : '';
  const activeMenu = invoiceId
    ? 'Voucher Update' + documentSuffix
    : 'Single Voucher';
  const motherMenu = invoiceId ? 'Voucher List' : 'Voucher';

  return (
    <>
      <AccPageTitle
        activeMenu={activeMenu}
        motherMenu={motherMenu}
        // activeMenu={`${getMenuName({ pathname, MapToCheck: locationMenuMap })}  ${invoiceEditData?.data?.documentNumber ? ' / ' + invoiceEditData?.data?.documentNumber : ''}`}
        // motherMenu={getMenuName({ pathname, MapToCheck: titleMenuMap })}
        isBackCallback={
          isTemplateEdit
            ? handleTemplateBackNavigation
            : invoiceId || !isEmptyObject(state)
              ? handleBackNavigation
              : null
        }
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* Not merely disabled - the editor is never mounted for a
                posted voucher, so there is no form holding ledger-committed
                values for anything to interact with. */}
            {!isPosted && (
              <Journals
                invoiceDataRefetch={invoiceDataRefetch}
                // getMenuName={getMenuName}
                hasInvoiceId={!!invoiceId}
                invoiceEditDataLoading={invoiceEditDataLoading}
                invoiceEditData={initialData}
                resetInvoiceEditData={resetInvoiceData}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default JVentry;
