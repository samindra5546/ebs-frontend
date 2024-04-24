import React from 'react';
import { Table } from 'react-bootstrap';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';

const PassengerInfo = ({ passengerList = [] }) => {
  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border">
      <Table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Passenger Type</th>
            <th>Status</th>
            <th>Ticket Number</th>
            <th>Date of Issues</th>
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
                  {prettyDateTime(passenger?.ticketIssueDate, true) || 'N/A'}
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
