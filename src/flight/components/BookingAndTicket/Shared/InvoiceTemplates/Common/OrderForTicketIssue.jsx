import React from 'react';
import { Table } from 'react-bootstrap';

const OrderForTicketIssue = ({ orderDetails = [] }) => {
  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border order-details-container">
      <Table>
        <thead>
          <tr>
            <th className="fw-bold">Product/ Services</th>
            <th colSpan={2} className="text-end pe-5 fw-bold">
              Order Summery
            </th>
            <th className="text-end pe-5 fw-bold">Amount (BDT)</th>
          </tr>
        </thead>
        <tbody>
          {orderDetails.map((item) => (
            <tr key={item.id}>
              <td></td>
              <td colSpan={2} className="text-end pe-5">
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
            <td colSpan={2} className="text-end pe-5">
              <p>Sub Total</p>
              <p>Convenience Charge</p>
              <p>Offer</p>
            </td>
            <td className="text-end pe-5">
              <p>
                {orderDetails
                  ?.reduce((acc, item) => acc + item?.totalSellingPrice || 0, 0)
                  ?.toLocaleString('en-US')}
              </p>
              <p>
                {orderDetails
                  ?.reduce((acc, item) => acc + item?.convenienceCharge || 0, 0)
                  ?.toLocaleString('en-US')}
              </p>
              <p>
                {orderDetails
                  ?.reduce((acc, item) => acc + item?.discountPrice || 0, 0)
                  ?.toLocaleString('en-US')}
              </p>
            </td>
          </tr>

          <tr>
            <td>
              <p className="fw-bold">Form of Payment</p>
            </td>
            <td>Online</td>
            <td className="text-end pe-5">
              <p className="fw-bold">
                You pay (for{' '}
                {orderDetails?.reduce((acc, item) => acc + item?.count || 0, 0)}{' '}
                traveller)
              </p>
              <p className="text-success">You Save</p>
            </td>
            <td className="text-end pe-5">
              <p className="fw-bold">
                {orderDetails
                  ?.reduce((acc, item) => acc + item?.totalSellingPrice || 0, 0)
                  ?.toLocaleString('en-US')}
              </p>
              <p className="text-success">
                {orderDetails
                  ?.reduce((acc, item) => acc + item?.discountPrice || 0, 0)
                  ?.toLocaleString('en-US')}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};

export default OrderForTicketIssue;
