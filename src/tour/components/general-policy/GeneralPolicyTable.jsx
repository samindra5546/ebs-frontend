import React from "react";
import { Table } from "react-bootstrap";

const GeneralPolicyTable = ({ data, updateHandler }) => {
  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="text-center">
            SL
          </th>
          <th scope="col">Default markup percentage</th>

          <th scope="col">Action</th>
        </tr>
      </thead>

      <tbody>
        <tr>
          <td>{1}</td>
          <td>{data?.defaultMarkup}</td>
          <td>
            <div className="d-flex gap-1 justify-content-center">
              <button
                onClick={() => updateHandler(data)}
                className="btn btn-primary shadow btn-xs sharp me-1"
              >
                <i className="fas fa-pencil-alt"></i>
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </Table>
  );
};

export default GeneralPolicyTable;
