import React, { useState } from 'react';
import { Tabs, Tab } from 'react-bootstrap';
import VoucherTypeWiseOperation from './VoucherTypeWiseOperation';
import OperationWiseVoucherType from './OperationWiseVoucherType';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import AccPageTitle from '../../components/common/AccPageTitle';

function VoucherOperationMapCreate() {
  const [activeTab, setActiveTab] = useState('voucherTypeWise');
  const {
    VOUCHER_TYPE_OPERATION_MAP,
    INTEGRATION_TITLE_TXT,
    VOUCHER_TYPE_OPERATION_MAP_CREATE
  } = BREADCRUMB_TEXT.otaIntegration;

  return (
    <>
      <AccPageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={VOUCHER_TYPE_OPERATION_MAP}
        isBack
        subMenus={[VOUCHER_TYPE_OPERATION_MAP_CREATE]}
      />

      <div className="card mt-3 p-4">
        <h4 className="mb-3">Voucher & Operation Tabs</h4>
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k)}
          id="voucher-operation-tabs"
          className="mb-3">
          <Tab eventKey="voucherTypeWise" title="Voucher Type Wise Operation">
            {activeTab === 'voucherTypeWise' && <VoucherTypeWiseOperation />}
          </Tab>

          <Tab eventKey="operationWise" title="Operation Wise Voucher Type">
            {activeTab === 'operationWise' && <OperationWiseVoucherType />}
          </Tab>
        </Tabs>
      </div>
    </>
  );
}

export default VoucherOperationMapCreate;

