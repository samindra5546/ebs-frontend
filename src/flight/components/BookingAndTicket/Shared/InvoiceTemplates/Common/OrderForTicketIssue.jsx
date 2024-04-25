import React from 'react';
import { Table } from 'react-bootstrap';

const OrderForTicketIssue = ({
  orderDetails = [],
  paymentMode = '',
  isPaid = false
}) => {
  const { subTotal, convenienceCharge, discountTotal, totalPax } =
    orderDetails.reduce(
      (acc, item) => {
        const totalSellingPrice = item?.totalSellingPrice || 0;
        const totalTaxPrice = item?.totalTaxSellingPrice || 0;
        const itemConvenienceCharge = item?.convenienceCharge || 0;
        const discountPrice = item?.discountPrice || 0;
        const totalPax = item?.count || 0;

        return {
          subTotal: acc.subTotal + totalSellingPrice + totalTaxPrice,
          convenienceCharge: acc.convenienceCharge + itemConvenienceCharge,
          discountTotal: acc.discountTotal + discountPrice,
          totalPax: acc.totalPax + totalPax
        };
      },
      { subTotal: 0, convenienceCharge: 0, discountTotal: 0, totalPax: 0 }
    );

  const totalPayable = subTotal + convenienceCharge - discountTotal;
  const totalSavings = totalPayable - subTotal;

  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border order-details-container">
      <Table>
        <thead>
          <tr>
            <th className="fw-bold">Product/ Services</th>
            <th></th>
            <th className="fw-bold">Order Summery</th>
            <th className="text-end pe-5 fw-bold">Amount (BDT)</th>
          </tr>
        </thead>
        <tbody>
          {orderDetails.map((item, index) => (
            <tr key={item.id}>
              <td>{index === 0 && <p className="fw-bold">1. Flight(s)</p>}</td>
              <td></td>
              <td className="">
                <h6 className="fw-bold m-0">
                  {item?.passengerType} x {item?.count} Traveler
                </h6>
                <p>
                  Base Fare ({item?.count} X{' '}
                  {item?.baseSellingPrice?.toLocaleString('en-US')})
                </p>
                <p>
                  Tax ({item?.count} X{' '}
                  {item?.taxSellingPrice?.toLocaleString('en-US')})
                </p>
              </td>
              <td className="text-end pe-5">
                <p className="mt-3">
                  {item?.totalSellingPrice?.toLocaleString('en-US')}
                </p>
                <p>{item?.totalTaxSellingPrice?.toLocaleString('en-US')}</p>
              </td>
            </tr>
          ))}

          <tr>
            <td></td>
            <td></td>
            <td className="">
              <p>Sub Total</p>
              <p>Convenience Charge</p>
              <p>Offer</p>
            </td>
            <td className="text-end pe-5">
              <p>{subTotal?.toLocaleString('en-US')}</p>
              <p>{convenienceCharge?.toLocaleString('en-US')}</p>
              <p>{discountTotal?.toLocaleString('en-US')}</p>
            </td>
          </tr>

          <tr>
            <td>
              <p className="fw-bold">Form of Payment</p>
            </td>
            <td className={isPaid ? 'paid-invoice-icon' : ''}>{paymentMode}</td>
            <td className="pe-0">
              <p className="fw-bold colored-cell ps-1">
                You pay (for {totalPax} traveller)
              </p>
              <p className="text-success ps-1">You Save</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="fw-bold colored-cell pe-4">
                {totalPayable?.toLocaleString('en-US')}
              </p>
              <p className="text-success pe-4">
                {totalSavings?.toLocaleString('en-US')}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};

export default OrderForTicketIssue;
