import React from 'react';
import { Table } from 'react-bootstrap';
import {
  dateFormatter,
  timeFormatter
} from '../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

const CRMCustomerSupportRequests = ({ data = [] }) => {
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
              Support Description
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
        {data.length > 0 ? (
          <tbody>
            {data.map((item = {}, index) => {
              return (
                <tr key={index}>
                  <td>{item?.supportCode ?? 'N/A'}</td>
                  <td>
                    {item?.createdDate ? (
                      <>
                        {' '}
                        {dateFormatter(item?.createdDate)} <span>:</span>
                        {timeFormatter(item?.createdDate)}
                      </>
                    ) : (
                      'N/A'
                    )}
                  </td>
                  <td>{item?.supportTypeName ?? 'N/A'}</td>
                  <td>{item?.supportDetails ?? 'N/A'}</td>
                  <td>
                    {item?.attachmentUrl ? (
                      <a
                        href={item?.attachmentUrl}
                        target="_blank"
                        className="d-flex gap-2 align-items-center"
                        rel="noreferrer">
                        View Attachment
                        <i className="fa-solid fa-arrow-up-right-from-square"></i>
                      </a>
                    ) : (
                      'N/A'
                    )}
                  </td>

                  <td>{item?.assignedBy ?? 'N/A'}</td>
                  <td>
                    {item?.status ? (
                      <div className="d-flex align-items-center">
                        <i
                          className={`fa fa-circle ${
                            item?.status === 'Unassigned'
                              ? 'text-warning'
                              : item?.status === 'InProgress'
                                ? 'text-info'
                                : item?.status === 'OnHold'
                                  ? 'text-primary'
                                  : item?.status === 'Resolved'
                                    ? 'text-success'
                                    : item?.status === 'Archived'
                                      ? 'text-danger'
                                      : ''
                          } me-1`}
                        />
                        {convertToTitleCase(item?.status)}
                      </div>
                    ) : (
                      'N/A'
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        ) : (
          <tbody>
            <tr>
              <td colSpan={99} className="text-center py-2">
                <div className="text-primary fs-6">No data available.</div>
              </td>
            </tr>
          </tbody>
        )}
      </Table>
    </div>
  );
};

export default CRMCustomerSupportRequests;
