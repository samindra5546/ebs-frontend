import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';

import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

// This page is only a tab shell - the forms, queries and mutations all live in
// these two children. It used to hold that logic itself, which is why its
// import list had drifted well past what it actually uses.
import GLwiseBranchMap from '../../components/GLmodule/BranchGLMap/GLwiseBranchMap';
import BranchWiseGLMap from '../../components/GLmodule/BranchGLMap/BranchWiseGLMap';

const BranchGLCodeMap = () => {
  const { CONFIG_TITLE_TXT, MAPPING_TXT } = BREADCRUMB_TEXT.glModule;

  const [activeTab, setActiveTab] = useState('glWise');

  return (
    <div>
      <AccPageTitle
        activeMenu={MAPPING_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={MAPPING_TXT}
      />

      <div className="card">
        <div className="card-body">
          <div className="form-validation">
            <Tabs
              activeKey={activeTab}
              onSelect={(k) => setActiveTab(k)}
              id="branch-gl"
              className="mb-3">
              <Tab eventKey="glWise" title="GL Wise Branch Map">
                {activeTab === 'glWise' && <GLwiseBranchMap />}
              </Tab>

              <Tab eventKey="branchWise" title="Branch Wise GL Map">
                {activeTab === 'branchWise' && <BranchWiseGLMap />}
              </Tab>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BranchGLCodeMap;

