import React from 'react';
import { Table } from 'react-bootstrap';

const PaymentClaimForm = ({ bookingInfo = {} }) => {
  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Group Fare Payment Claim</h4>
      </div>
      <div className="card-body">
        <div className="row form-group">
          <div className="col-xl-6 form-group mb-3 row">
            <label className="col-lg-4 col-form-label">Request ID</label>
            <div className="col-lg-6">
              <input
                type="text"
                className="form-control"
                readOnly
                value={bookingInfo?.requestCode}
                onChange={() => {}}
              />
            </div>
          </div>
          <div className="col-xl-6 form-group mb-3 row">
            <label className="col-lg-4 col-form-label">
              Destination Country
            </label>
            <div className="col-lg-6">
              <input
                type="text"
                className="form-control"
                readOnly
                value={bookingInfo?.destinationCountryName}
                onChange={() => {}}
              />
            </div>
          </div>
        </div>
        <Table
          responsive
          className="primary-table-bordered table-bordered mt-2">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="w-25">
                Total Service Amount
              </th>
              <th scope="col" className="w-25">
                Total Paid
              </th>
              <th scope="col" className="w-25">
                Total Due
              </th>
              <th scope="col" className="w-25">
                Claim Amount
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{bookingInfo?.netInvoiceAmount}</td>
              <td>{bookingInfo?.totalPaidAmount}</td>
              <td>{bookingInfo?.totalDueAmount}</td>
              <td>
                <input type="text" className="form-control" />
              </td>
            </tr>
          </tbody>
        </Table>
        <div className="d-flex justify-content-end">
          <div className="d-flex gap-3">
            <button className="btn btn-primary">Save</button>
            <button className="btn btn-danger">Reset</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentClaimForm;
