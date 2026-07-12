import React, { Fragment } from 'react';
import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';

const AssetGroupList = () => {
  const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.assetGroup;

  return (
    <Fragment>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />
    </Fragment>
  );
};

export default AssetGroupList;

