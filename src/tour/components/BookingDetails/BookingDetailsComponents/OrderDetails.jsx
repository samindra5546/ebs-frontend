import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from './DetailsTable';

export const OrderDetails = () => {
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
          style={{ marginRight: '1.2rem' }}>
          Amount (BDT)
        </p>
      )
    }
  ];

  const { columnData: columns } = useTableColumn({ columnsData });

  const orderHistoryData = generateOrderHistory({}, true);

  return (
    <div className="mx-4">
      {orderHistoryData && (
        <DetailsTable
          title="Order Details"
          columns={columns}
          data={orderHistoryData}
          hasBackgroundImage
          theme="compressed"
        />
      )}
    </div>
  );
};

function generateOrderHistory(data, isRefund) {
  console.log('🚀 ~ generateOrderHistory ~ isRefund:', isRefund);
  return isRefund
    ? [
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: (
            <span className="invoice-font-normal invoice-fw-medium text-dark ms-3">
              Tour Package
            </span>
          ),
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 invoice-font-normal invoice-fw-medium text-start text-truncate text-break text-dark">
              Refundable Amount
            </p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2"
              style={{ marginRight: '16%' }}>
              -30380
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">
              Booking ID 9989667441731
            </p>
          ),
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 invoice-font-normal invoice-fw-medium text-start text-truncate text-break text-dark">
              Cancellation Charge
            </p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2"
              style={{ marginRight: '16%' }}>
              2000
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">Sub Total</p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2"
              style={{ marginRight: '16%' }}>
              -18000
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: (
            <span className="invoice-fw-medium invoice-font-normal text-dark ms-3">
              Form of Payment
            </span>
          ),
          secondColumn: <span className="d-block ps-5 text-start">Cash</span>,
          orderSummary: (
            <p
              className="my-0 ps-2 text-start text-dark bg-danger-light invoice-font-normal invoice-fw-medium"
              style={{ marginLeft: '0.5rem' }}>
              Refund Amount
            </p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2 invoice-font-normal invoice-fw-medium bg-danger-light"
              style={{ marginRight: '16%' }}>
              -18000
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        }
      ]
    : [
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: (
            <span className="invoice-font-normal invoice-fw-medium text-dark ms-3">
              Tour Package
            </span>
          ),
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 invoice-font-normal invoice-fw-medium text-start text-truncate text-break text-dark">
              Coupeles Reteat at...
            </p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2"
              style={{ marginRight: '16%' }}>
              30380
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">
              Dubai, United Arab Emirates
            </p>
          ),
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">2 Adults</p>
          ),
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">3 Days 2 Nights</p>
          ),
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">Flight Included</p>
          ),
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">Sub Total</p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2"
              style={{ marginRight: '16%' }}>
              30380
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">Discount</p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2"
              style={{ marginRight: '16%' }}>
              380
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: (
            <span className="invoice-fw-medium invoice-font-normal text-dark ms-3">
              Form of Payment
            </span>
          ),
          secondColumn: <span className="d-block ps-5 text-start">Online</span>,
          orderSummary: (
            <p
              className="my-0 ps-2 text-start text-dark bg-primary-light invoice-font-normal invoice-fw-medium"
              style={{ marginLeft: '0.5rem' }}>
              Grand Total
            </p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2 invoice-font-normal invoice-fw-medium bg-primary-light"
              style={{ marginRight: '16%' }}>
              30000
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">Total Paid</p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2"
              style={{ marginRight: '16%' }}>
              20000
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: <span>&nbsp;</span>,
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 mb-2 ps-3 text-start text-dark invoice-font-normal invoice-fw-medium">
              Total Due
            </p>
          ),
          amount: (
            <p
              className="text-end text-dark my-0 pe-2 invoice-font-normal invoice-fw-medium"
              style={{ marginRight: '16%' }}>
              10000
            </p>
          )
        }
      ];
}

