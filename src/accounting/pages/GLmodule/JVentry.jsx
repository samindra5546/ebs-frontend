import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { API } from '../../api/endpoints';
import Journals from '../../components/GLmodule/Journals/index.jsx';
import useGET from '../../hooks/use-get.hook';
// import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import AccPageTitle from '../../components/common/AccPageTitle';
import { isEmptyObject } from '../../utils/commonFunc';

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

  const resetInvoiceData = (isEdit) => {
    setInitialData({});
    // navigate(whatIsMyPath(pathname));
    isEdit ? handleBackNavigation() : navigate(whatIsMyPath(pathname));
  };

  return (
    <>
      <AccPageTitle
        activeMenu={`Voucher Update ${invoiceEditData?.data?.documentNumber ? ' / ' + invoiceEditData?.data?.documentNumber : ''}`}
        motherMenu={'Voucher List'}
        // activeMenu={`${getMenuName({ pathname, MapToCheck: locationMenuMap })}  ${invoiceEditData?.data?.documentNumber ? ' / ' + invoiceEditData?.data?.documentNumber : ''}`}
        // motherMenu={getMenuName({ pathname, MapToCheck: titleMenuMap })}
        isBackCallback={!isEmptyObject(state) ? handleBackNavigation : null}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <Journals
              invoiceDataRefetch={invoiceDataRefetch}
              // getMenuName={getMenuName}
              hasInvoiceId={!!invoiceId}
              invoiceEditDataLoading={invoiceEditDataLoading}
              invoiceEditData={initialData}
              resetInvoiceEditData={resetInvoiceData}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default JVentry;
