import React from "react";

const CustomerInfo = () => {
  return (
    <div className="mt-3 ticket-card-container px-3">
      <table className="table table-sm table-borderless">
        <tbody>
          <tr>
            <td className="border-right-dashed semicircle-border">Name</td>
            <td className="px-5">Mr SAMIN YASER</td>
          </tr>
          <tr>
            <td className="border-right-dashed semicircle-border">Email</td>
            <td className="px-5">amisamin@gmail.com</td>
          </tr>
          <tr>
            <td className="border-right-dashed semicircle-border">Phone</td>
            <td className="px-5">+8801966744173</td>
          </tr>
          <tr>
            <td className="border-right-dashed semicircle-border">
              Payment Method
            </td>
            <td className="px-5">Online</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default CustomerInfo;
