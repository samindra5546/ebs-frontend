import { Fragment } from 'react';
import { reportDateFormatter } from '../../../utilities/dateFormatter';
import { formatNum } from '../../../utilities/helperUtils';

function TicketRefundNestedView({ passengerDetails, parentData = {} }) {
  const commonFlexProperty =
    'd-flex flex-column justify-content-center align-items-center flex-nowrap';

  const passengerLength = passengerDetails?.length;

  const rowsConfig = [
    {
      key: 'ticketStatus',
      render: (row) => row?.ticketStatus,
      isNumber: false,
      isParent: false
    },
    {
      key: 'eTicketNumber',
      render: (row) => row?.eTicketNumber,
      isNumber: false,
      isParent: false
    },
    {
      key: 'passengerName',
      render: (row) => row?.passengerName,
      isNumber: false,
      isParent: false
    },
    {
      key: 'passengerType',
      render: (row) => row?.passengerType,
      isNumber: false,
      isParent: false
    },
    {
      key: 'passengerMobile',
      render: (row) => row?.passengerMobile,
      isNumber: false,
      isParent: false
    },
    {
      key: 'passengerEmail',
      render: (row) => row?.passengerEmail,
      isNumber: false,
      isParent: false
    },
    {
      key: 'passengerPassport',
      render: (row) => row?.passengerPassport,
      isNumber: false,
      isParent: false
    },
    {
      key: 'basePurchasePrice',
      render: (row) => formatNum(row?.basePurchasePrice),
      isNumber: true,
      isParent: false
    },
    {
      key: 'taxPurchasePrice',
      render: (row) => formatNum(row?.taxPurchasePrice),
      isNumber: true,
      isParent: false
    },
    {
      key: 'markupAmount',
      render: (row) => formatNum(row?.markupAmount),
      isNumber: true,
      isParent: false
    },
    {
      key: 'airFare',
      render: (row) => formatNum(row?.airFare),
      isNumber: true,
      isParent: false
    },
    {
      key: 'discountCode',
      render: (discountCode) => discountCode,
      isNumber: false,
      isParent: true
    },
    {
      key: 'discountAmount',
      render: (row) => formatNum(row?.discountAmount),
      isNumber: true,
      isParent: false
    },
    {
      key: 'couponCode',
      render: (couponCode) => couponCode,
      isNumber: false,
      isParent: true
    },
    {
      key: 'couponAmount',
      render: (row) => formatNum(row?.couponAmount),
      isNumber: true,
      isParent: false
    },
    {
      key: 'specialCouponCode',
      render: (specialCouponCode) => specialCouponCode,
      isNumber: false,
      isParent: true
    },
    {
      key: 'specialCouponAmount',
      render: (row) => formatNum(row?.specialCouponAmount),
      isNumber: true,
      isParent: false
    },
    {
      key: 'totalDiscount',
      render: (row) => formatNum(row?.totalDiscount),
      isNumber: true,
      isParent: false
    },
    {
      key: 'serviceCharge',
      render: (row) => formatNum(row?.serviceCharge),
      isNumber: true,
      isParent: false
    },
    {
      key: 'convenienceFees',
      render: (row) => formatNum(row?.convenienceFees),
      isNumber: true,
      isParent: false
    },
    {
      key: 'refundPenalty',
      render: (row) => formatNum(row?.refundPenalty),
      isNumber: true,
      isParent: false
    },
    {
      key: 'refundAmount',
      render: (row) => formatNum(row?.refundAmount),
      isNumber: true,
      isParent: false
    },
    {
      key: 'isVoid',
      render: (isVoid) => (isVoid ? 'Void' : 'Refund'),
      isNumber: false,
      isParent: true
    },
    {
      key: 'reservationUserName',
      render: (reservationUserName) => reservationUserName,
      isNumber: false,
      isParent: true
    },
    {
      key: 'reconcileUserName',
      render: (reconcileUserName) => reconcileUserName,
      isNumber: false,
      isParent: true
    },
    {
      key: 'revenueUserName',
      render: (revenueUserName) => revenueUserName,
      isNumber: false,
      isParent: true
    },
    {
      key: 'transactionId',
      render: (transactionId) => transactionId,
      isNumber: false,
      isParent: true
    },
    {
      key: 'paymentDate',
      render: (paymentDate) => reportDateFormatter(paymentDate),
      isNumber: false,
      isParent: true
    },
    {
      key: 'paymentGateway',
      render: (paymentGateway) => paymentGateway,
      isNumber: false,
      isParent: true
    },
    {
      key: 'transactionAmount',
      render: (transactionAmount) => formatNum(transactionAmount),
      isNumber: true,
      isParent: true
    }
  ];

  return (
    passengerLength > 0 &&
    rowsConfig?.map(({ key, render, isNumber, isParent }) => (
      <td key={key} className="p-0">
        <div className={commonFlexProperty}>
          {isParent ? (
            <span
              className={`px-3 w-100 ${isNumber ? 'text-end' : 'text-start'}`}>
              {render(parentData?.[key])}
            </span>
          ) : (
            passengerDetails?.map((row, index) => (
              <Fragment key={index}>
                {render(row) && (
                  <span
                    className={`${isNumber ? 'text-end' : 'text-start'} px-3 py-2 w-100 border-bottom ${passengerLength === index + 1 ? 'border-bottom-0' : ''} `}
                    key={index}>
                    {render(row)}
                  </span>
                )}
              </Fragment>
            ))
          )}
        </div>
      </td>
    ))
  );
}

export default TicketRefundNestedView;
