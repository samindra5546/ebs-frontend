import React, { useEffect, useRef, useState } from "react";
import TableSearchBar from "../../../Common/TableSearchBar";
import { Table } from "react-bootstrap";
import ReactPagination from "../../../SharedLayouts/ReactPagination";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import TableEmptyMessage from "../../../SharedLayouts/TableEmptyMessage";
import moment from "moment";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { useQuery } from "@tanstack/react-query";
import { notifyError } from "../../../SharedLayouts/Toaster";
import TableLoaderSkeleton from "../../../SharedLayouts/TableLoaderSkeleton";
import PageTitle from "../../../SharedLayouts/PageTitle";
import { AiFillEye } from "react-icons/ai";

const AllTicketsTable = () => {
  const [searchParam, setSearchParam] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const searchRef = useRef(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const n_page = parseInt(searchParams.get("page")) || 1;
  const n_size = parseInt(searchParams.get("size")) || 10;

  useEffect(() => {
    setSearchParams((params) => {
      params.set("page", page);
      return params;
    });
  }, [page]);

  // get all tickets data

  const {
    data: allTickets,
    isLoading: allTicketsLoading,
    refetch,
  } = useQuery(
    [
      `/api/AllTicket/GetAll?BookingId=${searchParam}&PageNumber=${n_page}&PageSize=${n_size}`,
    ],
    {
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    }
  );

  return (
    <>
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Bookings And Tickets"
      ></PageTitle>
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">All Tickets List</h4>
            <TableSearchBar
              searchRef={searchRef}
              searchParam={searchParam}
              setSearchParam={setSearchParam}
              setPage={setPage}
            />
          </div>
          <div className="card-body">
            <Table
              responsive
              className="primary-table-bordered table-bordered custom-table"
            >
              <thead className="thead-primary">
                <tr>
                  <th
                    scope="col"
                    className="text-center"
                    style={{ width: "3%" }}
                  >
                    User <br /> Id
                  </th>
                  <th scope="col">
                    Booking <br />
                    ID
                  </th>
                  <th scope="col">
                    Supplier
                    <br /> PNR
                  </th>
                  <th scope="col">
                    Airline <br />
                    PNR
                  </th>
                  <th scope="col">
                    Issue <br />
                    Date & <br />
                    Time
                  </th>
                  <th scope="col">Airline</th>
                  <th scope="col">Route</th>
                  <th scope="col">
                    Flight
                    <br /> Date
                  </th>
                  <th scope="col">
                    Trip
                    <br /> Type
                  </th>
                  <th scope="col">Pax</th>
                  <th scope="col">
                    Primary <br />
                    Traveler <br />
                    Name
                  </th>
                  <th scope="col">
                    Primary <br />
                    Traveler <br />
                    Phone
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    Ticket <br />
                    Type
                  </th>
                  <th
                    scope="col"
                    className="text-center"
                    style={{ width: "5%" }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>

              {allTicketsLoading ? (
                <TableLoaderSkeleton rowCount={size} />
              ) : (
                <tbody>
                  {!allTickets?.data?.data?.length ? (
                    <TableEmptyMessage />
                  ) : (
                    allTickets?.data?.data?.map((item, idx) => {
                      const {
                        userId,
                        bookingId,
                        supplierPNR,
                        airlinePNR,
                        issueDateTime,
                        airline,
                        route,
                        flightDate,
                        tripType,
                        pax,
                        primaryTravelerName,
                        primaryTravelerPhone,
                        status,
                        ticketType,
                      } = item;
                      return (
                        <tr key={idx}>
                          <td>{userId}</td>
                          <td>{bookingId}</td>
                          <td>{supplierPNR}</td>
                          <td>{airlinePNR}</td>
                          <td>
                            {moment(issueDateTime).format("DD-MM-YYYY")} <br />
                            {moment(issueDateTime).format("HH:mm")}
                          </td>
                          <td>{airline}</td>
                          <td>
                            {route.split(",")?.map((r, i) => {
                              return (
                                <p key={i} className="m-0">
                                  {r}
                                </p>
                              );
                            })}
                          </td>
                          <td>
                            {flightDate.split(",")?.map((f, i) => {
                              return (
                                <p key={i} className="m-0">
                                  {f}
                                </p>
                              );
                            })}
                          </td>
                          <td>{tripType}</td>
                          <td>
                            {pax.split(",")?.map((p, i) => {
                              return (
                                <p key={i} className="m-0">
                                  {p}
                                </p>
                              );
                            })}
                          </td>
                          <td>{primaryTravelerName}</td>
                          <td>{primaryTravelerPhone}</td>
                          <td>{status}</td>
                          <td>{ticketType}</td>
                          <td className="text-center">
                            <Link to={"/invoice-registry"} title="View Details">
                              <AiFillEye className="text-primary fs-3" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              )}
            </Table>

            {!!allTickets?.data?.data && (
              <div className="d-flex gap-2 justify-content-between align-items-center">
                <div>
                  <select
                    value={n_size}
                    name="page"
                    id="page"
                    className="form-select"
                    onChange={(e) => {
                      setSize(e.target.value);
                      setPage(1);
                      setSearchParams((params) => {
                        params.set("size", e.target.value);
                        return params;
                      });
                    }}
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
                  totalPages={allTickets?.data?.totalPages}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AllTicketsTable;
