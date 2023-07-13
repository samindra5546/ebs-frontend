import React from "react";
import { Table } from "react-bootstrap";

const CouponPaymentMethodTable = ({
  payLoad,
  paymentMethodTypeData,
  paymentMethodTypeDetails,
  paymentMethodCardInforData,
  brandType,
  cardType,
}) => {
  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="text-center" style={{ width: "5%" }}>
            SL
          </th>

          <th scope="col" className="">
            Payment method
          </th>
          <th scope="col" className="">
            Card Info
          </th>
          <th scope="col" className="">
            Brand
          </th>
          <th scope="col" className="">
            Card
          </th>
          <th scope="col" className="text-center" style={{ width: "7%" }}>
            Action
          </th>
        </tr>
      </thead>

      <tbody>
        {payLoad?.map((item, index) => (
          <tr>
            <td>{index + 1}</td>
            <td>{item.paymentMethodId}</td>
            <td>{item.paymentMethodCardInformationId}</td>
            <td>{item.brandType}</td>
            <td>{item.cardType}</td>
            <td>
              <div className="d-flex gap-1 justify-content-center">
                <button className="btn btn-primary shadow btn-xs sharp me-1">
                  <i className="fas fa-pencil-alt"></i>
                </button>
                <button className="btn btn-danger shadow btn-xs sharp">
                  <i className="fa fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
};

export default CouponPaymentMethodTable;
