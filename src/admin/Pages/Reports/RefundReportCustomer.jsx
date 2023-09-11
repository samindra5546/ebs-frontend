import React from "react";
import { Table } from "react-bootstrap";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TablePagination from "../../Components/Common/TableComponents/TablePagination";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../Components/SharedLayouts/PageTitle";

const data = [
  {
    sl: 1,
    bookingId: "FT121",
    pnr: "HVGC87",
    amount: 9000,
    createDate: "2021-08-01",
    adjustmentDate: "2021-08-01",
    status: "Success",
  },
  {
    sl: 2,
    bookingId: "FT121",
    pnr: "HVGC87",
    amount: 9000,
    createDate: "2021-08-01",
    adjustmentDate: "2021-08-01",
    status: "Success",
  },
];
const RefundReportCustomer = () => {
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();
  return (
    <div>
      <PageTitle
        activeMenu={"Refund Report (Customer)"}
        motherMenu={"Reports"}
      />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Refund Report (Customer)</h4>
            <TableSearchBar />
          </div>

          <div className="card-body">
            <Table responsive className="primary-table-bordered table-bordered">
              <thead className="thead-primary text-center">
                <tr>
                  <th>SL</th>
                  <th>Booking ID</th>
                  <th>PNR</th>
                  <th>Amount</th>
                  <th>Create Date</th>
                  <th>Adjustment Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, i) => (
                  <tr key={i}>
                    <td>{item.sl}</td>
                    <td>{item.bookingId}</td>
                    <td>{item.pnr}</td>
                    <td>{item.amount}</td>
                    <td>{item.createDate}</td>
                    <td>{item.adjustmentDate}</td>
                    <td>{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <TablePagination
              totalPages={data?.totalPages}
              totalRecords={data?.totalRecords}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefundReportCustomer;
