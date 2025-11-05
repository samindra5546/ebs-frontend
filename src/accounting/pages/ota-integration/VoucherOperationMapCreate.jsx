import React from "react";
import { Tabs, Tab, Container } from "react-bootstrap";

function VoucherOperationMapCrete() {
    return (
      <Container className="mt-4">
        <h4 className="mb-3">Voucher & Operation Tabs</h4>
        <Tabs defaultActiveKey="voucherTypeWise" id="voucher-operation-tabs" className="mb-3">
          <Tab eventKey="voucherTypeWise" title="VoucherTypeWiseOperation">
            <div className="p-3">
              <h5>Voucher Type Wise Operation</h5>
              <p>This section contains content related to VoucherTypeWiseOperation.</p>
            </div>
          </Tab>
  
          <Tab eventKey="operationWise" title="OperationWiseVoucherType">
            <div className="p-3">
              <h5>Operation Wise Voucher Type</h5>
              <p>This section contains content related to OperationWiseVoucherType.</p>
            </div>
          </Tab>
        </Tabs>
      </Container>
    );
  }

  export default VoucherOperationMapCrete;
  