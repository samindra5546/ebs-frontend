import React, { useState } from "react";
import { Tabs, Tab } from "react-bootstrap";
import VoucherTypeWiseOperation from "./VoucherTypeWiseOperation";
import OperationWiseVoucherType from "./OperationWiseVoucherType";

function VoucherOperationMapCreate() {
  const [activeTab, setActiveTab] = useState("voucherTypeWise");

  return (
    <div className="card mt-3 p-4">
      <h4 className="mb-3">Voucher & Operation Tabs</h4>
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        id="voucher-operation-tabs"
        className="mb-3"
      >
        <Tab eventKey="voucherTypeWise" title="Voucher Type Wise Operation">
          {activeTab === "voucherTypeWise" && <VoucherTypeWiseOperation />}
        </Tab>

        <Tab eventKey="operationWise" title="Operation Wise Voucher Type">
          {activeTab === "operationWise" && <OperationWiseVoucherType />}
        </Tab>
      </Tabs>
    </div>
  );
}

export default VoucherOperationMapCreate;
