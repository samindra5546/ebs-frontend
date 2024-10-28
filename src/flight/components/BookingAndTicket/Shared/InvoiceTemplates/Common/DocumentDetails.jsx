import React from 'react';
import { Table } from 'react-bootstrap';

const DocumentDetails = () => {
  return (
    <div className="break-avoid document-details-container">
      <div className="vertical-text">E-Ticket</div>
      <div className="table-first-cell-dashed-border flex-grow-1">
        <Table>
          <thead>
            <tr>
              <th>Doc Number</th>
              <th>Source</th>
              <th>Customer Name</th>
              <th>Service/ Product</th>
              <th>Status</th>
              <th>Bag</th>
            </tr>
          </thead>
          <tbody>
            {new Array(1).fill(0).map((_, index) => (
              <tr key={index + 1}>
                <td>22057429370814</td>
                <td>firsttrip.com</td>
                <td>SAMIN YEASER (ADT)</td>
                <td>
                  <p>1. LH 757 BOM-FRA 19Jun</p>
                  <p>2. LH 757 BOM-FRA 19Jun</p>
                </td>
                <td>Issued</td>
                <td>
                  <p>1 piece, 23KG</p>
                  <p>1 piece, 23KG</p>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  );
};

export default DocumentDetails;
