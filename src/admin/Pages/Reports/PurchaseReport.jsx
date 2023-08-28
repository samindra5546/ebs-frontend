import React from "react";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import { Table } from "react-bootstrap";
import ReactPagination from "../../Components/SharedLayouts/ReactPagination";

const data = [
  {
    date: "2021-08-01",
    bookingId: "FT121",
    pnr: "HVGC87",
    ticketNumber: "FT14561",
    passengerName: "Mahin",
    passengerType: "Adult",
    baseFare: 8000,
    tax: 100,
    totalPrice: 9000,
  },
  {
    date: "2021-08-01",
    bookingId: "FT121",
    pnr: "HVGC87",
    ticketNumber: "FT14561",
    passengerName: "Mahin",
    passengerType: "Adult",
    baseFare: 8000,
    tax: 100,
    totalPrice: 9000,
  },
];
const PurchaseReport = () => {
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();
  return (
    <div>
      <PageTitle activeMenu={"Purchase Report"} motherMenu={"Reports"} />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Purchase Report</h4>
            <TableSearchBar />
          </div>

          <div className="card-body">
            <Table responsive className="primary-table-bordered table-bordered">
              <thead className="thead-primary text-center">
                <tr>
                  <th>Date</th>
                  <th>Booking ID</th>
                  <th>PNR</th>
                  <th>Ticket Number</th>
                  <th>Passenger Name</th>
                  <th>Passenger Type</th>
                  <th>Base Fare</th>
                  <th>Tax</th>
                  <th>Total Price</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, i) => (
                  <tr key={i}>
                    <td>{item.date}</td>
                    <td>{item.bookingId}</td>
                    <td>{item.pnr}</td>
                    <td>{item.ticketNumber}</td>
                    <td>{item.passengerName}</td>
                    <td>{item.passengerType}</td>
                    <td>{item.baseFare}</td>
                    <td>{item.tax}</td>
                    <td>{item.totalPrice}</td>
                  </tr>
                ))}
              </tbody>
            </Table>

            {!!data?.totalPages && (
              <div className="d-flex gap-2 justify-content-between align-items-center">
                <div>
                  <select
                    value={size}
                    name="page"
                    id="page"
                    className="form-select"
                    onChange={(e) => setSize(e.target.value)}
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                <ReactPagination
                  currentPage={page}
                  setCurrentPage={setPage}
                  totalPages={data?.totalPages}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchaseReport;
