import React, { Fragment } from 'react';
import PaymentExpireTimeLimit from '../../../adminPanel/components/AdminPanel/GeneralConfiguration/PaymentExpireTimeLimit';
import RedisCashClear from '../../../adminPanel/components/AdminPanel/GeneralConfiguration/RedisCashClear';
import PageTitle from '../../components/SharedLayouts/PageTitle';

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
