import React from 'react';
import { Table } from 'react-bootstrap';

const CRMCustomerSupportRequests = ({ data }) => {
  return (
    <div>
      <h4 className="fs-4 mb-2">Suppport Information:</h4>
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
          {data.map((item = {}, index) => {
            return (
              <tr key={index}>
                <td>{item?.supportId ?? 'N/A'}</td>
                <td>{item?.createdDate ?? 'N/A'}</td>
                <td>{item?.supportTypeName ?? 'N/A'}</td>
                <td>{item?.supportDetails ?? 'N/A'}</td>
                <td>{item?.attachmentUrl ?? 'N/A'}</td>
                <td>{item?.assignedBy ?? 'N/A'}</td>
                <td>{item?.status ?? 'N/A'}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
};

export default CRMCustomerSupportRequests;
