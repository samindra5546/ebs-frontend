import React from 'react';
import { Table } from 'react-bootstrap';

export default function OrderDetailsForMeetNGreet({
  orderDetailsData = {},
  isPaid = true
}) {
  const { totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,} = orderDetailsData;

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
          <tr>
            <td></td>
            <td></td>
            <td>
              <div className="d-flex flex-column align-items-start justify-content-start">
                <span className='fw-bold'>DHAKA (DAC)</span>
                <span>BG-386</span>
                <span>23-01-2024, Sun</span>
                <span>2 Persons</span>
              </div>
            </td>
            <td className="text-end pe-5 align-top">{1380?.toLocaleString('en-IN')}</td>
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
            <td className='fw-bold'>Total Selling Price</td>
            <td className="fw-bold text-end pe-5">{totalSellingPrice?.toLocaleString('en-IN')}</td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td>Discount</td>
            <td className="text-end pe-5">{totalDiscount?.toLocaleString('en-IN')}</td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td className="pe-0">
              <p className="fw-bold colored-cell ps-1">Grand Total</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="fw-bold colored-cell pe-4">
                {netInvoiceAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>

          <tr>
            <td>
            <p className="fw-bold">Form of Payment</p>
            </td>
            <td className={isPaid ? 'paid-invoice-icon' : ''}>{paymentMethod}</td>
            <td className="pe-0">
              <p className="ps-1">Total Paid Amount</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="pe-4">
                {totalPaidAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td className="pe-0">
              <p className="fw-bold ps-1">Total Due Amount</p>
            </td>
            <td className="text-end ps-0 pe-4">
              <p className="fw-bold pe-4">
                {totalDueAmount?.toLocaleString('en-IN')}
              </p>
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
}
