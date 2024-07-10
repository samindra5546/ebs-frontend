import React from 'react';
import { Table } from 'react-bootstrap';

const ContactUser = ({ contactUser = {} }) => {
  return (
    <div className="break-avoid invoice-table-container table-first-cell-dashed-border">
      <Table>
        <thead>
          <tr>
            <th>Name</th>
            <th>User ID</th>
            <th>Email Address</th>
            <th>Contact Number</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{contactUser?.name?.trim() || 'N/A'}</td>
            <td>{contactUser?.userId || 'N/A'}</td>
            <td className="text-nowrap">{contactUser?.email || 'N/A'}</td>
            <td>{contactUser?.contactNumber?.trim() || 'N/A'}</td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};

export default ContactUser;
