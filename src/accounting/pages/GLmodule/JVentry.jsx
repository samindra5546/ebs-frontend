import React from 'react';
import { useLocation, useParams } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../api/endpoints';
import Journals from '../../components/GLmodule/Journals';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const JVentry = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.glModule;

  const locationMenuMap = new Map([
    ['/jv-entry', 'JV Entry'],
    ['/customer-invoice', 'Customer Invoice'],
    ['/supplier-invoice', 'Supplier Invoice'],
    ['/bank-payment', 'Bank Payment']
  ]);

  function getMenuName({pathname, MapToCheck}) {
    const basePath = pathname.replace(/\/\d+$/, '');
  
    return MapToCheck.get(basePath) || null;
  }
  

  const location = useLocation();
  const { id: invoiceId } = useParams();

  const { pathname } = location || {};

  const { data: invoiceEditData, refetch: invoiceDataRefetch, loading: invoiceEditDataLoading } = useGET(
    `${API?.GetModuleWiseTransaction}/${invoiceId}`,
    {},
    !!invoiceId
  );

  return (
    <>
      <PageTitle
        activeMenu={getMenuName({pathname, MapToCheck: locationMenuMap})}
        motherMenu={CONFIG_TITLE_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <Journals
            invoiceDataRefetch={invoiceDataRefetch}
              getMenuName={getMenuName}
              hasInvoiceId={!!invoiceId}
              invoiceEditDataLoading={invoiceEditDataLoading}
              invoiceEditData={invoiceEditData?.data}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default JVentry;
