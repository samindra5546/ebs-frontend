import React, { Fragment } from 'react';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import PaymentExpireTimeLimit from '../components/AdminPanel/GeneralConfiguration/PaymentExpireTimeLimit';
import RedisCashClear from '../components/AdminPanel/GeneralConfiguration/RedisCashClear';

const GeneralConfiguration = () => {
  return (
    <Fragment>
      <PageTitle
        activeMenu="General Configuration"
        motherMenu="Configuration"
      />

      <PaymentExpireTimeLimit />
      <RedisCashClear />
    </Fragment>
  );
};

export default GeneralConfiguration;
