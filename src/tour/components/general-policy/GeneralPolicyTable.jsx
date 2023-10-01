import React from "react";
import { Table } from "react-bootstrap";

const GeneralPolicyTable = ({ data, updateHandler, deleteRow }) => {
  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="text-center">
            SL
          </th>

          <th scope="col">Default markup percentage details</th>
          <th scope="col">Status</th>
          <th scope="col">Action</th>
        </tr>
      </thead>

      <tbody>
        <tr>
          <td>{1}</td>
          <td>{data?.defaultMarkup}</td>
          <td>
            {data?.isActive ? (
              <div className="d-flex align-items-center">
                <i className="fa fa-circle text-success me-1"></i> Active
              </div>
            ) : (
              <div className="d-flex align-items-center">
                <i className="fa fa-circle text-danger me-1"></i> Inactive
              </div>
            )}
          </td>
          <td>
            <div className="d-flex gap-1 justify-content-center">
              <button
                onClick={() => updateHandler(data)}
                className="btn btn-primary shadow btn-xs sharp me-1"
              >
                <i className="fas fa-pencil-alt"></i>
              </button>

              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => deleteRow(index)}
              >
                <i className="fa fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </Table>
  );
};

export default GeneralPolicyTable;
