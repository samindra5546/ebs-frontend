import React from 'react';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import Journals from '../../components/GLmodule/Journals';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const JVentry = () => {
  const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.glModule;

  const locationMenuMap = new Map([
    ['/jv-entry', 'JV Entry'],
    ['/customer-invoice', 'Customer Invoice'],
    ['/supplier-invoice', 'Supplier Invoice'],
    ['/bank-payment', 'Bank Payment'],
  ]);

  const location = useLocation();
  const { pathname } = location || {};

  return (
    <>
      <PageTitle
        activeMenu={locationMenuMap?.get(pathname)}
        motherMenu={CONFIG_TITLE_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <Journals />
          </div>
        </div>
      </div>
    </>
  );
};

export default JVentry;
