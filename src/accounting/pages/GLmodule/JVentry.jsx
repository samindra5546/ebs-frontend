import React from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const JVentry = () => {
  const { CONFIG_TITLE_TXT, JV_ENTRY } = BREADCRUMB_TEXT.glModule;

  return (
    <PageTitle
      activeMenu={JV_ENTRY}
      motherMenu={CONFIG_TITLE_TXT}
    />
  );
};

export default JVentry;

