import moment from 'moment';
import React from 'react';
import { Table } from 'react-bootstrap';

const PassengerInfo = ({ passengerList = [] }) => {
  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border">
      <Table>
        <thead>
          <tr>
            <th className="fw-bold">Name</th>
            <th className="fw-bold">Passenger Type</th>
            <th className="fw-bold">Status</th>
            <th className="fw-bold">Ticket Number</th>
            <th className="fw-bold">Date of Issues</th>
          </tr>
        </thead>
        <tbody>
          {passengerList.map((passenger, index) => {
            return (
              <tr key={index}>
                <td>{passenger?.name || 'N/A'}</td>
                <td>{passenger?.passengerType || 'N/A'}</td>
                <td>{passenger?.status || 'N/A'}</td>
                <td>{passenger?.eTicketNumber || 'N/A'}</td>
                <td>
                  {passenger?.ticketIssueDate
                    ? moment(passenger?.ticketIssueDate).format(
                        'DD-MM-YYYY, ddd'
                      )
                    : 'N/A'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
};

export default PassengerInfo;
