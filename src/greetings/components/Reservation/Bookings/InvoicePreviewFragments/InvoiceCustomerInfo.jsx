import React from 'react';

const InvoiceCustomerInfo = ({ invoiceData = {} }) => {
  return (
    <div className="mt-3 ticket-invoice-container ticket-card-container break-avoid">
      <table className="custom-ticket-table table table-sm table-borderless">
        <thead>
          <tr>
            <th className="border-right-dashed top-semicircle-border col-3">
              <b>Name</b>
            </th>
            <th className="text-center">
              <b>Customer ID</b>
            </th>
            <th className="text-center">
              <b>Contact Number</b>
            </th>
            <th className="text-center">
              <b>Email</b>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td className="border-right-dashed bottom-semicircle-border">
              dsbdsb
            </td>
            <td className="text-center">sdbdfn</td>
            <td className="text-center">fbdbf</td>
            <td className="text-center">sdbsbdf</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default InvoiceCustomerInfo;
