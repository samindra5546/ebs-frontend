import React, { Fragment } from "react";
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
    // ticket-status
    {
      key: 'ticketStatus',
      render: (row) => row?.ticketStatus,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    // e-ticket number
    {
      key: 'eTicketNumber',
      render: (row) => row?.eTicketNumber,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    // name
    {
      key: 'passengerName',
      render: (row) => row?.passengerName,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    // type
    {
      key: 'passengerType',
      render: (row) => row?.passengerType,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    // mobile
    {
      key: 'passengerMobile',
      render: (row) => row?.passengerMobile,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    // email
    {
      key: 'passengerEmail',
      render: (row) => row?.passengerEmail,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    // passport number
    {
      key: 'passengerPassport',
      render: (row) => row?.passengerPassport,
      isNumber: false,
      isParent: false,
      isDate: false
    },
    // base fare
    {
      key: 'basePurchasePrice',
      render: (row) => formatNum(row?.basePurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // tax
    {
      key: 'taxPurchasePrice',
      render: (row) => formatNum(row?.taxPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // exempt tax
    {
      key: 'aitPurchaseExemptTax',
      render: (row) => formatNum(row?.aitPurchaseExemptTax),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // ait
    {
      key: 'aitPurchasePrice',
      render: (row) => formatNum(row?.aitPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // penalty (re-issue)
    {
      key: 'reissuePurchasePenalty',
      render: (row) => formatNum(row?.reissuePurchasePenalty),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // supplier commission
    {
      key: 'supplierPurchaseCommission',
      render: (row) => formatNum(row?.supplierPurchaseCommission),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // supplier price
    {
      key: 'supplierPurchasePrice',
      render: (row) => formatNum(row?.supplierPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // baggage
    {
      key: 'baggagePurchasePrice',
      render: (row) => formatNum(row?.baggagePurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // meals/food
    {
      key: 'mealsPurchasePrice',
      render: (row) => formatNum(row?.mealsPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // seat
    {
      key: 'seatPurchasePrice',
      render: (row) => formatNum(row?.seatPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // wheel chair
    {
      key: 'wheelchairPurchasePrice',
      render: (row) => formatNum(row?.wheelchairPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // insurance info
    {
      key: 'insurancePurchasePrice',
      render: (row) => formatNum(row?.insurancePurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // baggage protection
    {
      key: 'baggageProtectionPurchasePrice',
      render: (row) => formatNum(row?.baggageProtectionPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // esim services
    {
      key: 'esimPurchasePrice',
      render: (row) => formatNum(row?.esimPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // gateway charge
    {
      key: 'gatewayCharge',
      render: (row) => formatNum(row?.gatewayCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // emi charge
    {
      key: 'emiCharge',
      render: (row) => formatNum(row?.emiCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // purchase price
    {
      key: 'totalPurchasePrice',
      render: (row) => formatNum(row?.totalPurchasePrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // penalty (re-issue)
    {
      key: 'reissueSellingPenalty',
      render: (row) => formatNum(row?.reissueSellingPenalty),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // ait
    {
      key: 'aitSellingPrice',
      render: (row) => formatNum(row?.aitSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // markup amount
    {
      key: 'markupAmount',
      render: (row) => formatNum(row?.markupAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // baggage
    {
      key: 'baggageSellingPrice',
      render: (row) => formatNum(row?.baggageSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // meals/food
    {
      key: 'mealsSellingPrice',
      render: (row) => formatNum(row?.mealsSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // seat
    {
      key: 'seatSellingPrice',
      render: (row) => formatNum(row?.seatSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // wheel chair
    {
      key: 'wheelchairSellingPrice',
      render: (row) => formatNum(row?.wheelchairSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // insurance fee
    {
      key: 'insuranceSellingPrice',
      render: (row) => formatNum(row?.insuranceSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // baggage protection
    {
      key: 'baggageProtectionSellingPrice',
      render: (row) => formatNum(row?.baggageProtectionSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // esim services
    {
      key: 'esimSellingPrice',
      render: (row) => formatNum(row?.esimSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // dynamic discount amount
    {
      key: 'discountAmount',
      render: (row) => formatNum(row?.discountAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // coupon discount amount
    {
      key: 'couponAmount',
      render: (row) => formatNum(row?.couponAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // special coupon amount
    {
      key: 'specialCouponAmount',
      render: (row) => formatNum(row?.specialCouponAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // service charge amount
    {
      key: 'serviceCharge',
      render: (row) => formatNum(row?.serviceCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // other charges
    {
      key: 'otherCharge',
      render: (row) => formatNum(row?.otherCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // convenience fee
    {
      key: 'convenienceFeesAmount',
      render: (row) => formatNum(row?.convenienceFeesAmount),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // emi charge
    {
      key: 'emiCharge',
      render: (row) => formatNum(row?.emiCharge),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // sales amount
    {
      key: 'totalSellingPrice',
      render: (row) => formatNum(row?.totalSellingPrice),
      isNumber: true,
      isParent: false,
      isDate: false
    },
    // transaction id
    {
      key: 'transactionId',
      render: (row) => row?.transactionId,
      isNumber: false,
      isParent: true,
      isDate: false
    },
    // transaction date
    {
      key: 'paymentDate',
      render: (row) => row?.paymentDate,
      isDate: true,
      isNumber: false,
      isParent: true
    },
    // gateway
    {
      key: 'paymentGateway',
      render: (row) => row?.paymentGateway,
      isDate: false,
      isNumber: false,
      isParent: true
    },
    // card no / mobile no
    {
      key: 'paymentCardNumber',
      render: (row) => row?.paymentCardNumber,
      isDate: false,
      isNumber: false,
      isParent: true
    },
    // transaction amount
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

export default React.memo(IssueReissueNestedInfoViewer);
