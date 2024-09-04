import moment from 'moment';
import React from 'react';
import { Table } from 'react-bootstrap';
import { getPassengerType } from '../../../../../helpers/utilities';

const PassengerInfo = ({ passengerList = [] }) => {
  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border">
      <Table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Passenger Type</th>
            <th>Status</th>
            <th>E-Ticket Number</th>
            <th>Date of Issues</th>
          </tr>
        </thead>
        <tbody>
          {console.log(passengerList)}
          {passengerList.map((passenger, index) => {
            return (
              <tr key={index + 1}>
                <td>{passenger?.name || 'N/A'}</td>
                <td>{getPassengerType(passenger?.passengerType)  || 'N/A'}</td>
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
