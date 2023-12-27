import React from 'react';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import PaymentReceivedHeader from '../../../../components/General/Payment/PaymentReceivedHeader';

const PaymentReceived = () => {
  return (
    <>
      <PageTitle activeMenu="Payment Received" motherMenu="Payment" />

      <div className="card">
        <div className="card-header flex-wrap gap-2 justify-content-between">
          <h4 className="card-title">Payment Received</h4>
        </div>
        <div className="card-body py-3">
          <PaymentReceivedHeader />
        </div>
      </div>
    </>
  );
};

export default PaymentReceived;
