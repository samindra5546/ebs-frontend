import React from 'react';
import { Table } from 'react-bootstrap';
import { dateFormatter } from '../../../../../../utilities/dateFormatter';

export default function OrderDetailsForMeetNGreet({ orderDetailsData = {} }) {
  const {
    destinationCityName,
    airportCode,
    flightNumber,
    flightDate,
    numberOfTravelers,
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,
    paymentStatus
  } = orderDetailsData;

  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border order-details-container">
      <Table>
        <thead>
          <tr>
            <th className="font-w600">Product/ Services</th>
            <th></th>
            <th className="font-w600">Order Summery</th>
            <th className="text-end pe-5 font-w600">Amount (BDT)</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td></td>
            <td></td>
            <td>
              <div className="d-flex flex-column align-items-start justify-content-start ps-1">
                <span className="font-w600">
                  {destinationCityName} ({airportCode})
                </span>
                <span>{flightNumber}</span>
                <span>{dateFormatter(flightDate)}</span>
                <span>{numberOfTravelers} Persons</span>
              </div>
            </td>
            <td className="font-w600 text-end pe-5 align-top">
              {totalSellingPrice?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td className="pt-0">
              <span className="ps-1">Discount</span>
            </td>
            <td className="text-end pe-5">
              {totalDiscount?.toLocaleString('en-IN')}
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td className="pe-0">
              <p className="font-w600 colored-cell ps-1">Grand Total</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="font-w600 colored-cell pe-4">
                {netInvoiceAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>

          <tr>
            <td className="py-0">
              <p className="font-w600">Form of Payment</p>
            </td>
            <td
              className={
                paymentStatus?.toLowerCase() === 'paid'
                  ? 'paid-invoice-icon'
                  : ''
              }>
              {paymentMethod}
            </td>
            <td className="pe-0 pb-0">
              <p className="ps-1">Total Paid Amount</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="pe-4">{totalPaidAmount?.toLocaleString('en-IN')}</p>
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td className="pe-0 pt-0">
              <p className="font-w600 ps-1">Total Due Amount</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="font-w600 pe-4">
                {totalDueAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
}
