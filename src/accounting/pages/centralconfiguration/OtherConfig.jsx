import React from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import useAccessPermission from '../../hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const OtherConfig = () => {
  const { CONFIG_TITLE_TXT, OTHER_CONFIG } = BREADCRUMB_TEXT.config;

  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();
  return (
    <>
      <AccPageTitle activeMenu={OTHER_CONFIG} motherMenu={CONFIG_TITLE_TXT} />
    </>
  );
};

export default OtherConfig;
