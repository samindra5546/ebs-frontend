import React, { useMemo, useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

import { useForm, useWatch } from 'react-hook-form';
import { FORM_TEXTS } from '../../utils/formText';
import { API } from '../../api/endpoints';
import { Button, Tab, Table, Tabs } from 'react-bootstrap';
import useGET from '../../hooks/use-get.hook';
import CommonInputFields from '../../components/common/CommonInputFields';
import TableLoaderSkeleton from '../../components/common/DataTable/TableHelpers';
import usePost from '../../hooks/use-post.hook';
import { notifySuccess } from '../../utils/customToast';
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

