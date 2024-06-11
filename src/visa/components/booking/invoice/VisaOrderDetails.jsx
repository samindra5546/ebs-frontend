import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from '../../../../tour/components/BookingDetails/BookingDetailsComponents/DetailsTable';

export const VisaOrderDetails = ({ data }) => {
  const columnsData = [
    { key: 'productServices', header: () => <span>Product/Services</span> },
    {
      key: 'secondColumn',
      header: () => <div style={{ width: '260px' }}>&nbsp;</div>
    },
    {
      key: 'orderSummary',
      header: () => <span className="d-block text-start">Order Summary</span>
    },
    {
      key: 'amount',
      header: () => (
        <p
          className="my-0 text-end text-nowrap"
          style={{ marginRight: '0.9rem' }}>
          Amount (BDT)
        </p>
      )
    }
  ];

  const { columnData: columns } = useTableColumn({ columnsData });

  // const orderHistoryData = generateOrderHistory(data, !!data?.refundSummary);

  return (
    <div className="mx-4">
      {/* {orderHistoryData && ( */}
      <DetailsTable
        title="Order Details"
        columns={columns}
        // data={orderHistoryData}
        data={[]}
        hasBackgroundImage
        theme="compressed"
      />
      {/* )} */}
    </div>
  );
};

