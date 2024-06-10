import React, { Fragment } from 'react';
import PaymentExpireTimeLimit from '../../components/AdminPanel/GeneralConfiguration/PaymentExpireTimeLimit';
import PageTitle from '../../components/SharedLayouts/PageTitle';

const GeneralConfiguration = () => {
  return (
    <Fragment>
      <PageTitle
        activeMenu="General Configuration"
        motherMenu="Configuration"
      />

      <PaymentExpireTimeLimit />
    </Fragment>
  );
};

export default GeneralConfiguration;
