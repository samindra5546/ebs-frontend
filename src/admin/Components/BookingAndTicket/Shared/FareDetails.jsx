import React from "react";

const FareDetails = () => {
  return (
    <div className=" table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>SL</th>
            <th>Type</th>
            <th className="text-end">Base Fare (BDT)</th>
            <th>Tax (BDT)</th>
            <th>AIT/VAT (BDT)</th>
            <th>Person</th>
            <th>Total</th>
          </tr>
          <tr className="">
            <td>1</td>
            <td>Adult</td>
            <td className="text-end">6000</td>
            <td>1100</td>
            <td>0</td>
            <td>1</td>
            <td>7100</td>
          </tr>
          <tr className="data">
            <td>2</td>
            <td>Adult</td>
            <td className="text-end">6000</td>
            <td>1100</td>
            <td>0</td>
            <td>1</td>
            <td>7100</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td className="title">Sub Total</td>
            <td className="title">11900</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Tarvel Insurance</td>
            <td>20</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Baggage Protection</td>
            <td>80</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td>Convinent Charge</td>
            <td>80</td>
          </tr>
          <tr className="">
            <td colSpan={5}></td>
            <td className="title">Grand Total</td>
            <td className="title">12000</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default FareDetails;
