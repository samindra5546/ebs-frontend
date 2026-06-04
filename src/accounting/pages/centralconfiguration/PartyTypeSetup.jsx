import React from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const PartyTypeSetup = () => {
  const { CONFIG_TITLE_TXT, PARTY_TYPE_SETUP } = BREADCRUMB_TEXT.config;
  return (
    <>
      <AccPageTitle
        activeMenu={PARTY_TYPE_SETUP}
        motherMenu={CONFIG_TITLE_TXT}
      />
    </>
  );
};

export default PartyTypeSetup;
