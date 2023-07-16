import React from "react";
import { Table } from "react-bootstrap";
import TableSearchBar from "../../Common/TableSearchBar";

const BookingRestrictionsTable = () => {
  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between gap-2">
        <h4 className="card-title col-lg-8">Booking Restriction List</h4>
        <TableSearchBar />
      </div>
      <div className="card-body">
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: "3%" }}>
                SL
              </th>
              <th scope="col" className="w-25">
                Restriction Name
              </th>
              <th scope="col" className="w-25">
                Valid From
              </th>
              <th scope="col" className="w-25">
                Valid To
              </th>
              <th scope="col" className="w-25">
                Status
              </th>
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>
        </Table>
      </div>
    </div>
  );
};

export default BookingRestrictionsTable;
