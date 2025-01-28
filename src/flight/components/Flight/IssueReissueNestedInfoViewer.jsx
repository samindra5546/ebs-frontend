import { Fragment } from "react";
import { reportDateFormatter } from "../../../utilities/dateFormatter";
import { formatNum } from "../../../utilities/helperUtils";

function IssueReissueNestedInfoViewer({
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
      key: 'reissuePurchasePenalty',
      render: (row) => formatNum(row?.reissuePurchasePenalty),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'aitPurchasePrice',
      render: (row) => formatNum(row?.aitPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'airlinePurchaseCommission',
      render: (row) => formatNum(row?.airlinePurchaseCommission),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'baggagePurchasePrice',
      render: (row) => formatNum(row?.baggagePurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'mealsPurchasePrice',
      render: (row) => formatNum(row?.mealsPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'seatPurchasePrice',
      render: (row) => formatNum(row?.seatPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'wheelchairPurchasePrice',
      render: (row) => formatNum(row?.wheelchairPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'insurancePurchasePrice',
      render: (row) => formatNum(row?.insurancePurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'baggageProtectionPurchasePrice',
      render: (row) => formatNum(row?.baggageProtectionPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'esimPurchasePrice',
      render: (row) => formatNum(row?.esimPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'gatewayCharge',
      render: (row) => formatNum(row?.gatewayCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'emiCharge',
      render: (row) => formatNum(row?.emiCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'totalPurchasePrice',
      render: (row) => formatNum(row?.totalPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'reissueSellingPenalty',
      render: (row) => formatNum(row?.reissueSellingPenalty),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'aitSellingPrice',
      render: (row) => formatNum(row?.aitSellingPrice),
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
      key: 'baggageSellingPrice',
      render: (row) => formatNum(row?.baggageSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'mealsSellingPrice',
      render: (row) => formatNum(row?.mealsSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'seatSellingPrice',
      render: (row) => formatNum(row?.seatSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'wheelchairSellingPrice',
      render: (row) => formatNum(row?.wheelchairSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'insuranceSellingPrice',
      render: (row) => formatNum(row?.insuranceSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'baggageProtectionSellingPrice',
      render: (row) => formatNum(row?.baggageProtectionSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'esimSellingPrice',
      render: (row) => formatNum(row?.esimSellingPrice),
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
      key: 'serviceCharge',
      render: (row) => formatNum(row?.serviceCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'otherCharge',
      render: (row) => formatNum(row?.otherCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'convenienceFeesAmount',
      render: (row) => formatNum(row?.convenienceFeesAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'emiCharge',
      render: (row) => formatNum(row?.emiCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    {
      key: 'totalSellingPrice',
      render: (row) => formatNum(row?.totalSellingPrice),
      isNumber: true,
      isParent: false,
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
      key: 'paymentCardNumber',
      render: (row) => row?.paymentCardNumber,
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

export default IssueReissueNestedInfoViewer;
