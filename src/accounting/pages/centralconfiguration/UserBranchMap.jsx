import React from 'react';
import { useNavigate } from 'react-router-dom';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const UserBranchMap = () => {
  const { CONFIG_TITLE_TXT, USER_BRANCH_MAPPING } = BREADCRUMB_TEXT.config;

  return (
    <AccPageTitle
      motherMenu={CONFIG_TITLE_TXT}
      activeMenu={USER_BRANCH_MAPPING}
      isBack
    />
  );
};

export default UserBranchMap;

