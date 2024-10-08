import React from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import Journals from '../../components/GLmodule/Journals';

const JVentry = () => {
  const { CONFIG_TITLE_TXT, JV_ENTRY } = BREADCRUMB_TEXT.glModule;

  return (
    <>
      <PageTitle activeMenu={JV_ENTRY} motherMenu={CONFIG_TITLE_TXT} />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <Journals />
          </div>
        </div>
      </div>
    </>
  );
};

export default JVentry;

