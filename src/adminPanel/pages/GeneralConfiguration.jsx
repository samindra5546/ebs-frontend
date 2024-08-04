import React, { Fragment } from 'react';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import PaymentExpireTimeLimit from '../components/AdminPanel/GeneralConfiguration/PaymentExpireTimeLimit';
import RedisCacheClear from '../components/AdminPanel/GeneralConfiguration/RedisCacheClear';

const GeneralConfiguration = () => {
  return (
    <Fragment>
      <PageTitle
        activeMenu="General Configuration"
        motherMenu="Configuration"
      />

      <PaymentExpireTimeLimit />
      <RedisCacheClear />
    </Fragment>
  );
};

export default GeneralConfiguration;
