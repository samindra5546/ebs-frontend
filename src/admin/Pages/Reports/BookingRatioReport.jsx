import React from "react";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import { Table } from "react-bootstrap";
import ReactPagination from "../../Components/SharedLayouts/ReactPagination";

const data = [
  {
    sl: 1,
    userId: "FT11",
    searchDate: "2021-08-01",
    journeyType: "One Way",
    routes: "DAC-CGP",
    classType: "Economy",
    adults: 1,
    childs: 0,
    infants: 0,
    bookingDate: "2021-08-01",
    bookingId: "FT11",
    finalStatus: "Success",
    ticketStatus: "Success",
    bookingRatio: "100%",
  },
  {
    sl: 2,
    userId: "FT12",
    searchDate: "2021-08-01",
    journeyType: "One Way",
    routes: "DAC-CGP",
    classType: "Economy",
    adults: 1,
    childs: 0,
    infants: 0,
    bookingDate: "2021-08-01",
    bookingId: "FT12",
    finalStatus: "Success",
    ticketStatus: "Success",
    bookingRatio: "100%",
  },
];
const BookingRatioReport = () => {
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();
  return (
    <div>
      <PageTitle activeMenu={"Booking Ratio Report"} motherMenu={"Reports"} />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Booking Ratio Report</h4>
            <TableSearchBar />
          </div>

          <div className="card-body">
            <Table responsive className="primary-table-bordered table-bordered">
              <thead className="thead-primary text-center">
                <tr>
                  <th>SL</th>
                  <th>User ID</th>
                  <th>Search Date</th>
                  <th>Journey Type</th>
                  <th>Routes</th>
                  <th>Class Type</th>
                  <th>Adults</th>
                  <th>Childs</th>
                  <th>Infants</th>
                  <th>Booking Date</th>
                  <th>Booking ID</th>
                  <th>Final Status</th>
                  <th>Ticket Status</th>
                  <th>Booking Ratio</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, i) => (
                  <tr key={i}>
                    <td>{item.sl}</td>
                    <td>{item.userId}</td>
                    <td>{item.searchDate}</td>
                    <td>{item.journeyType}</td>
                    <td>{item.routes}</td>
                    <td>{item.classType}</td>
                    <td>{item.adults}</td>
                    <td>{item.childs}</td>
                    <td>{item.infants}</td>
                    <td>{item.bookingDate}</td>
                    <td>{item.bookingId}</td>
                    <td>{item.finalStatus}</td>
                    <td>{item.ticketStatus}</td>
                    <td>{item.bookingRatio}</td>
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

export default BookingRatioReport;
