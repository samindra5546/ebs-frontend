import React from "react";

const FareDetails = () => {
  return (
    <div>
      <table className="table table-responsive table-borderless header-info">
        <tbody>
          <tr className="title">
            <th>Type</th>
            <th>Base Fare</th>
            <th>Tax</th>
            <th>AIT/VAT</th>
            <th>Person</th>
            <th>Total</th>
          </tr>
          <tr className="data">
            <td>Adult</td>
            <td>6000</td>
            <td>1100</td>
            <td>0</td>
            <td>1</td>
            <td>7100</td>
          </tr>
          <tr className="data">
            <td>Adult</td>
            <td>6000</td>
            <td>1100</td>
            <td>0</td>
            <td>1</td>
            <td>7100</td>
          </tr>
          <tr className="data">
            <td colSpan={4}></td>
            <td className="title">Sub Total</td>
            <td className="title">11900</td>
          </tr>
          <tr className="data">
            <td colSpan={4}></td>
            <td>Tarvel Insurance</td>
            <td>20</td>
          </tr>
          <tr className="data">
            <td colSpan={4}></td>
            <td>Baggage Protection</td>
            <td>80</td>
          </tr>
          <tr className="data">
            <td colSpan={4}></td>
            <td>Convinent Charge</td>
            <td>80</td>
          </tr>
          <tr className="data">
            <td colSpan={4}></td>
            <td className="title">Grand Total</td>
            <td className="title">12000</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default FareDetails;
