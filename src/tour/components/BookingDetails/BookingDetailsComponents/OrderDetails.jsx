import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import thankYouImage from '../../../icons/paid-check.svg';
import { DetailsTable } from './DetailsTable';

export const OrderDetails = ({ data }) => {
  const columnsData = [
    {
      key: 'productServices',
      header: () => <div className="">Product/Services</div>
    },
    {
      key: 'secondColumn',
      header: () => <div className="order-details-second-column">&nbsp;</div>
    },
    {
      key: 'orderSummary',
      header: () => <div className="text-start">Order Summary</div>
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

  const orderHistoryData = generateOrderHistory(data, !!data?.refundSummary);

  return (
    <div className="mx-4 position-relative no-break-in-print-mode break-avoid">
      {orderHistoryData && (
        <DetailsTable
          title="Order Details"
          columns={columns}
          data={orderHistoryData}
          hasBackgroundImage
          theme="compressed"
        />
      )}

      {data?.totalDue <= 0 && (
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
            <div className="invoice-font-normal invoice-fw-medium text-dark px-3">
              Holiday Package
            </div>
          ),
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 invoice-font-normal invoice-fw-medium text-start text-truncate text-break text-dark">
              Refundable Amount
            </p>
          ),
          amount: (
            <p
              className={`text-end my-0 pe-2 ${data?.refundSummary?.refundableAmount >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.refundSummary?.refundableAmount}
            </p>
          )
        },
        {
          productServices: '',
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 text-start text-dark">
              Booking ID {data?.tourDetails?.bookingId}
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
              className={`text-end my-0 pe-2 ${data?.refundSummary?.cancellationCharge >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.refundSummary?.cancellationCharge}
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
              className={`text-end my-0 pe-2 ${data?.refundSummary?.subTotal >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.refundSummary?.subTotal}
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
            <div className="invoice-fw-medium invoice-font-normal text-dark px-3">
              Form of Payment
            </div>
          ),
          secondColumn: (
            <span className="d-block ps-5 text-start">
              {data?.refundSummary?.paymentMode || 'N/A'}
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
              {data?.refundSummary?.refundAmount}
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
            <div className="invoice-font-normal invoice-fw-medium text-dark px-3">
              Holiday Package
            </div>
          ),
          secondColumn: '',
          orderSummary: (
            <p className="my-0 ps-3 invoice-font-normal invoice-fw-medium text-start text-break text-dark invoice-order-details-title">
              {data?.packageName}
            </p>
          ),
          amount: (
            <p
              className={`text-end my-0 pe-2 ${data?.packageTotalPrice >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.packageTotalPrice}
            </p>
          )
        },
        // {
        //   productServices: '',
        //   secondColumn: '',
        //   orderSummary: (
        //     <p className="my-0 ps-3 text-start text-dark">
        //       {data?.tourCity}, {data?.tourCountry}
        //     </p>
        //   ),
        //   amount: ''
        // },
        // {
        //   productServices: '',
        //   secondColumn: '',
        //   orderSummary: (
        //     <p className="my-0 ps-3 text-start text-dark">
        //       {data?.travellerCount}
        //     </p>
        //   ),
        //   amount: ''
        // },
        // {
        //   productServices: '',
        //   secondColumn: '',
        //   orderSummary: (
        //     <p className="my-0 ps-3 text-start text-dark">{data?.duration}</p>
        //   ),
        //   amount: ''
        // },
        // {
        //   productServices: '',
        //   secondColumn: '',
        //   orderSummary: (
        //     <p className="my-0 ps-3 text-start text-dark">
        //       Flight {data?.withFlight ? '' : 'Not'} Included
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
              className={`text-end my-0 pe-2 ${data?.packageTotalPrice >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.subTotal}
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
              {data?.discount}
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
            <div className="invoice-fw-medium invoice-font-normal text-dark px-3">
              Form of Payment
            </div>
          ),
          secondColumn: (
            <span className="d-block ps-5 text-start">
              {Array.isArray(data?.paymentHistoryList)
                ? data?.paymentHistoryList.length > 0
                  ? data?.paymentHistoryList.at(-1)?.paymentMode
                  : 'N/A'
                : 'N/A'}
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
              className={`text-end my-0 pe-2 invoice-font-normal invoice-fw-medium bg-primary-light ${data?.grandTotal >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.grandTotal}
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
              className={`text-end my-0 pe-2 ${data?.totalPaid >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.totalPaid}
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
              className={`text-end text-dark my-0 pe-2 invoice-font-normal invoice-fw-medium ${data?.totalDue >= 0 ? 'text-dark' : 'text-danger'}`}
              style={{ marginRight: '16%' }}>
              {data?.totalDue}
            </p>
          )
        }
      ];
}

