import React from "react";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import { Table } from "react-bootstrap";
import ReactPagination from "../../Components/SharedLayouts/ReactPagination";
import { useQuery } from "@tanstack/react-query";
import { notifyError } from "../../Components/SharedLayouts/Toaster";
import { Filter } from "../../Components/Common/Filter/Filter";
import TableLoaderSkeleton from "../../Components/SharedLayouts/TableLoaderSkeleton";

const BookingRatioReport = () => {
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();

  const { data: allBookingRatioData, isLoading: allBookingRatioLoading } =
    useQuery(
      [`/api/Report/GetBookingRatioReport?PageNumber=${page}&PageSize=${size}`],
      {
        onError: (error) => {
          notifyError(error?.response?.data?.message);
        },
      }
    );

  return (
    <div>
      <PageTitle activeMenu={"Booking Ratio Report"} motherMenu={"Reports"} />

      <div className="row">
        <div className="col-lg-12">
          <Filter
            title={"Booking Ratio Report"}
            topicName={"BookingRatioReport"}
          />
        </div>
      </div>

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
              {allBookingRatioLoading && <TableLoaderSkeleton />}
              <tbody>
                {allBookingRatioData?.data?.data.map((item, i) => (
                  <tr key={i}>
                    <td>{(page - 1) * size + (i + 1)}</td>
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

            {allBookingRatioData?.data?.data && (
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
                  totalPages={allBookingRatioData?.data?.totalPages}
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
