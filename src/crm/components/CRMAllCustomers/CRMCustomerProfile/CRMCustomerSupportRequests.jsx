import React from 'react';
import { Table } from 'react-bootstrap';

const CRMCustomerSupportRequests = () => {
  return (
    <div>
      <h4 className="fs-4 mb-2">Travelers Information:</h4>
      <Table responsive className="primary-table-bordered  table-container">
        <thead className="table-light">
          <tr>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Support ID
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Created on
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Support Type
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Support Details
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Attachment
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Assisted by
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="">324</td>
            <td className="">19-06-23 17:50​</td>
            <td className="">Refund</td>
            <td className="">Support Details​</td>
            <td className="">View</td>
            <td className="">Taseen</td>
            <td className="">In-Progress​</td>
          </tr>
          <tr>
            <td className="">324</td>
            <td className="">19-06-23 17:50​</td>
            <td className="">Refund</td>
            <td className="">Support Details​</td>
            <td className="">View</td>
            <td className="">Taseen</td>
            <td className="">In-Progress​</td>
          </tr>
          <tr>
            <td className="">324</td>
            <td className="">19-06-23 17:50​</td>
            <td className="">Refund</td>
            <td className="">Support Details​</td>
            <td className="">View</td>
            <td className="">Taseen</td>
            <td className="">In-Progress​</td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};

export default CRMCustomerSupportRequests;
