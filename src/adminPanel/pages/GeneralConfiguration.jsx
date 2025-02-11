import React, { Fragment } from 'react';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import B2COTPLimit from '../components/AdminPanel/GeneralConfiguration/B2COTPLimit';
import PaymentExpireTimeLimit from '../components/AdminPanel/GeneralConfiguration/PaymentExpireTimeLimit';
import RedisCacheClear from '../components/AdminPanel/GeneralConfiguration/RedisCacheClear';

const GeneralConfiguration = () => {
  return (
    <Fragment>
      <PageTitle
        activeMenu="General Configuration"
        motherMenu="Configuration"
      />

      <PermissionWrapper componentCode={AdminComponentCode.Update}>
        <PaymentExpireTimeLimit />
      </PermissionWrapper>

      <PermissionWrapper componentCode={AdminComponentCode.Add}>
        <RedisCacheClear />
      </PermissionWrapper>

      <PermissionWrapper componentCode={AdminComponentCode.View}>
        <B2COTPLimit />
      </PermissionWrapper>
    </Fragment>
  );
};

export default GeneralConfiguration;
