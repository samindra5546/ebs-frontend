import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from '../../../../tour/components/BookingDetails/BookingDetailsComponents/DetailsTable';
import thankYouImage from '../../../../tour/icons/paid-check.svg';

export const VisaOrderDetails = ({ data }) => {
  const columnsData = [
    { key: 'productServices', header: () => <span>Product/Services</span> },
    {
      key: 'secondColumn',
      header: () => <div className="order-details-second-column">&nbsp;</div>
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

  const orderHistoryData = generateOrderHistory(data, !!data?.refund);

  return (
    <div className="mx-4 position-relative no-break-in-print-mode break-avoid">
      <DetailsTable
        title="Order Details"
        columns={columns}
        data={orderHistoryData}
        hasBackgroundImage
        theme="compressed"
      />
      {data?.body?.totalDue <= 0 && (
        <div className="position-absolute invoice-thank-you-image">
          <img src={thankYouImage} />
        </div>
      )}
    </div>
  );
};

function generateOrderHistory(data, isRefund) {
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
              Visa Assistance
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
              className={`text-end my-0 pe-2 ${data?.refund?.refundableAmount >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.refund?.refundableAmount}
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">
              Booking ID {data?.body?.requestId}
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
              className={`text-end my-0 pe-2 ${data?.refund?.cancellationCharge >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.refund?.cancellationCharge}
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
              className={`text-end my-0 pe-2 ${data?.refund?.subTotal >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.refund?.subTotal}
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
          secondColumn: (
            <span className="d-block ps-5 text-start">
              {data?.refund?.paymentMode || 'N/A'}
            </span>
          ),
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
              {data?.refund?.refundAmount}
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
              Visa Assistance
            </span>
          ),
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 invoice-font-normal invoice-fw-medium text-start text-truncate text-break text-dark">
              {data?.body?.visaCountry}
            </p>
          ),
          amount: (
            <p
              className={`text-end my-0 pe-2 ${data?.body?.totalPrice >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.body?.totalPrice}
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">
              {data?.body?.serviceName}
            </p>
          ),
          amount: ''
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">
              {data?.body?.travellerCount} Adult
              {data?.body?.travellerCount !== 1 ? 's' : ''}
            </p>
          ),
          amount: ''
        },
        // {
        //   productServices: '',
        //   secondColumn: '',
        //   orderSummary: (
        //     <p className="my-0 ps-3 text-start text-dark">{data?.body?.duration}</p>
        //   ),
        //   amount: ''
        // },
        // {
        //   productServices: '',
        //   secondColumn: '',
        //   orderSummary: (
        //     <p className="my-0 ps-3 text-start text-dark">
        //       Flight {data?.body?.withFlight ? '' : 'Not'} Included
        //     </p>
        //   ),
        //   amount: ''
        // },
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
              className={`text-end my-0 pe-2 ${data?.body?.totalPrice >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.body?.totalPrice}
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
              {data?.body?.discount}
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
          secondColumn: (
            <span className="d-block ps-5 text-start">
              {data?.body?.paymentForm || 'N/A'}
            </span>
          ),
          orderSummary: (
            <p
              className="my-0 ps-2 text-start text-dark bg-primary-light invoice-font-normal invoice-fw-medium"
              style={{ marginLeft: '0.5rem' }}>
              Grand Total
            </p>
          ),
          amount: (
            <p
              className={`text-end my-0 pe-2 invoice-font-normal invoice-fw-medium bg-primary-light ${data?.body?.grandTotal >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.body?.grandTotal}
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
              // className="text-end text-dark my-0 pe-2"
              className={`text-end my-0 pe-2 ${data?.body?.totalPaid >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.body?.totalPaid}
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
              className={`text-end text-dark my-0 pe-2 invoice-font-normal invoice-fw-medium ${data?.body?.totalDue >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.body?.totalDue}
            </p>
          )
        }
      ];
}

