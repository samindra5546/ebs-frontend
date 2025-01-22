import { Fragment } from "react";
import { reportDateFormatter } from "../../../utilities/dateFormatter";
import { formatNum } from "../../../utilities/helperUtils";

function TicketRefundNestedView({
  passengerDetails,
  parentData = {}
}) {
  const commonFlexProperty =
    'd-flex flex-column justify-content-center align-items-center flex-nowrap';

  const passengerLength = passengerDetails?.length;

  const rowsConfig = [
    {
      key: 'ticketStatus',
      render: (row) => row?.ticketStatus,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    {
      key: 'eTicketNumber',
      render: (row) => row?.eTicketNumber,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    {
      key: 'passengerName',
      render: (row) => row?.passengerName,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    {
      key: 'passengerType',
      render: (row) => row?.passengerType,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    {
      key: 'passengerMobile',
      render: (row) => row?.passengerMobile,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    {
      key: 'passengerEmail',
      render: (row) => row?.passengerEmail,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    {
      key: 'passengerPassport',
      render: (row) => row?.passengerPassport,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    {
      key: 'basePurchasePrice',
      render: (row) => formatNum(row?.basePurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'taxPurchasePrice',
      render: (row) => formatNum(row?.taxPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'markupAmount',
      render: (row) => formatNum(row?.markupAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'airFare',
      render: (row) => formatNum(row?.airFare),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'discountCode',
      render: (row) => row?.discountCode,
      isNumber: false,
      isParent: true,
      isDate: false
    },
    {
      key: 'discountAmount',
      render: (row) => formatNum(row?.discountAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'couponCode',
      render: (row) => row?.couponCode,
      isNumber: false,
      isParent: true,
      isDate: false
    },
    {
      key: 'couponAmount',
      render: (row) => formatNum(row?.couponAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'specialCouponCode',
      render: (row) => row?.specialCouponCode,
      isNumber: false,
      isParent: true,
      isDate: false
    },
    {
      key: 'specialCouponAmount',
      render: (row) => formatNum(row?.specialCouponAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'totalDiscount',
      render: (row) => formatNum(row?.totalDiscount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'refundPenalty',
      render: (row) => formatNum(row?.refundPenalty),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'serviceCharge',
      render: (row) => formatNum(row?.serviceCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'refundAmount',
      render: (row) => formatNum(row?.refundAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'refundType',
      render: (row) => row?.refundType,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    {
      key: 'reservationUserName',
      render: (row) => row?.reservationUserName,
      isNumber: false,
      isParent: true,
      isDate: false
    },
    {
      key: 'reconcileUserName',
      render: (row) => row?.reconcileUserName,
      isNumber: false,
      isParent: true,
      isDate: false
    },
    {
      key: 'revenueUserName',
      render: (row) => row?.revenueUserName,
      isNumber: false,
      isParent: true,
      isDate: false
    },
    {
      key: 'transactionId',
      render: (row) => row?.transactionId,
      isNumber: false,
      isParent: true,
      isDate: false
    },
    {
      key: 'paymentDate',
      render: (row) => row?.paymentDate,
      isDate: true,
      isNumber: false,
      isParent: true
    },
    {
      key: 'paymentGateway',
      render: (row) => row?.paymentGateway,
      isDate: false,
      isNumber: false,
      isParent: true
    },
    {
      key: 'transactionAmount',
      render: (row) => formatNum(row?.transactionAmount),
      isDate: false,
      isNumber: true,
      isParent: true
    }
  ];

  return (
    passengerLength > 0 &&
    rowsConfig?.map(({ key, render, isNumber, isParent, isDate = false }) => (
      <td key={key} className="p-0">
        <div className={commonFlexProperty}>
          {isParent ? (
            <span
              className={`px-3 w-100 ${isNumber ? 'text-end' : 'text-start'}`}>
              {isNumber
                ? formatNum(parentData?.[key])
                : isDate
                  ? reportDateFormatter(parentData?.[key])
                  : parentData?.[key]}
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
