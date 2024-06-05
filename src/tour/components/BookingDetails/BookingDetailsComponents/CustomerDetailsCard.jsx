import React from 'react';

const CustomerDetailsCard = ({ data = {} }) => {
  return (
    <div className="mx-4 ticket-card-container break-avoid">
      <table className="custom-ticket-table table table-sm table-borderless">
        <thead>
          <tr>
            {/* top-semicircle-border */}
            <th className="border-right-dashed col-3 text-dark fw-bold p-2">
              Name
            </th>
            <th className="text-center text-dark fw-bold p-2">User Id</th>
            <th className="text-center text-dark fw-bold p-2">Email Address</th>
            <th className="text-center text-dark fw-bold p-2">
              Contact Number
            </th>
            <th className="text-center text-dark fw-bold p-2">
              Invoice Address
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            {/* bottom-semicircle-border */}
            <td className="border-right-dashed p-3">
              {data?.data?.customerName}
            </td>
            <td className="text-center p-3">{data?.data?.userId}</td>
            <td className="text-center p-3">{data?.data?.customerEmail}</td>
            <td className="text-center p-3">{data?.data?.customerMobile}</td>
            <td className="text-center p-3">Customer Invoice Address</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default CustomerDetailsCard;

