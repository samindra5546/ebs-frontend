import React, { Fragment, useState } from "react";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import useUrlPagination from "../../hooks/useUrlPagination";
import { downloadExcelCsvFileGet } from "../../helpers/downloadExelCsvFile";
import { useQuery } from "@tanstack/react-query";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import TablePagination from "../../components/Common/TableComponents/TablePagination";
import TableLoaderSkeleton from "../../components/SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../components/SharedLayouts/TableEmptyMessage";
import { dateFormatter, timeFormatter } from "../../../utilities/dateFormatter";
import { Table } from "react-bootstrap";

const ReissueReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();
  const [apiUrl, setApiUrl] = useState("");

  const [downloadTypes] = useState([
    { id: "excel", name: "Excel" },
    { id: "csv", name: "CSV" },
  ]);

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFileGet({
      apiEndoint: `/api/Report/GetReissueReportExport?Type=${downloadType}${apiUrl}`,
      fileName: "ReIssueReport",
      type: downloadType,
    });
  };

  //getting report data
  const { isLoading: allDataLoading, data: allData } = useQuery(
    [
      `/api/Report/GetReissueReport?PageNumber=${page}&PageSize=${size}${apiUrl}`,
    ],
    {
      enabled: !!apiUrl,
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  const filter_schema = yup.object({
    fromDate: yup.string().trim().required("From date is required"),
    toDate: yup
      .string()
      .trim()
      .required("To date is required")
      .test(
        "greater than from data",
        "To date must be greater than from date",
        (value, context) => {
          if (context?.parent?.fromDate > value) {
            return false;
          }
          return true;
        },
      ),
  });

  //  Hook form for  validation  and  form  handling //
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(filter_schema),
  });

  //onSubmit
  const onSubmit = (data) => {
    setApiUrl(
      `&FromDate=${data.fromDate}&ToDate=${data.toDate}&BookingId=${data.bookingId}&UserId=${data.userId}&TicketNumber=${data.ticketNumber}&AirlinePNR=${data.airlinePNR}&SupplierPNR=${data.supplierPNR}&ReissueAirlinePNR=${data.reissueAirlinePNR}&ReissueSupplierPNR=${data.reissueSupplierPNR}`,
    );
  };
  return (
    <Fragment>
      <PageTitle activeMenu="Reissue Report" motherMenu="Reports" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header ">
              <h4 className="card-title">ReIssue Report Filter</h4>
              <div className="form-group  d-flex gap-2">
                <div className="">
                  <select
                    className="form-select"
                    id="downloadType"
                    name="downloadType"
                    disabled={!allData?.data?.data}
                    value={""}
                    onChange={(e) => {
                      reportDonwloadhandler(e.target.value);
                    }}
                  >
                    <option value={""} hidden>
                      Download As
                    </option>
                    {downloadTypes?.map(({ name = "", id = "" }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    {/* from date  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="fromDate"
                        >
                          From Date
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="date"
                            className="form-control"
                            id="fromDate"
                            name="fromDate"
                            {...register("fromDate")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.fromDate?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* To date  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="toDate "
                        >
                          To Date
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="Date"
                            className="form-control"
                            id="toDate"
                            name="toDate"
                            {...register("toDate")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.toDate?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* Booking ID   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="bookingId"
                        >
                          Booking ID
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="bookingId"
                            name="bookingId"
                            placeholder="Enter Booking ID"
                            {...register("bookingId")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bookingId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* User ID   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="userId"
                        >
                          User ID
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="userId"
                            name="userId"
                            placeholder="Enter User ID"
                            {...register("userId")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.userId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Ticket Number   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="ticketNumber"
                        >
                          Ticket Number
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="ticketNumber"
                            name="ticketNumber"
                            placeholder="Enter Ticket Number"
                            {...register("ticketNumber")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.ticketNumber?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Airline PNR   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="airlinePNR"
                        >
                          Airline PNR
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="airlinePNR"
                            name="airlinePNR"
                            placeholder="Enter Airline PNR"
                            {...register("airlinePNR")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.airlinePNR?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Supplier PNR   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="supplierPNR"
                        >
                          Supplier PNR
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="supplierPNR"
                            name="supplierPNR"
                            placeholder="Enter Supplier PNR"
                            {...register("supplierPNR")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.supplierPNR?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Reissue Airline PNR   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="reissueAirlinePNR"
                        >
                          Reissue Airline PNR
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="reissueAirlinePNR"
                            name="reissueAirlinePNR"
                            placeholder="Enter ReissueAirline PNR"
                            {...register("reissueAirlinePNR")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.reissueAirlinePNR?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Reissue Supplier PNR   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="reissueSupplierPNR"
                        >
                          Reissue Supplier PNR
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="reissueSupplierPNR"
                            name="reissueSupplierPNR"
                            placeholder="Enter Reissue Supplier PNR"
                            {...register("reissueSupplierPNR")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.reissueSupplierPNR?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* action button  */}
                    <div className="form-group mb-3 row gap-2">
                      <div className="col-lg-12  d-flex justify-content-center align-items-center flex-wrap  gap-1 ">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={apiUrl && allDataLoading}
                        >
                          {apiUrl && allDataLoading ? "Searching..." : "Search"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => {
                            reset();
                            setApiUrl("");
                          }}
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            <div className="card-body">
              {allData?.data?.data && apiUrl && (
                <Fragment>
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered"
                  >
                    <thead className="thead-primary text-center">
                      <tr style={{ whiteSpace: "nowrap", fontWeight: "bold" }}>
                        <td colSpan={2}></td>
                        <td className="frozen-column"></td>
                        <td colSpan={4}></td>
                        <td colSpan={2}>Booking Date &amp; Time</td>
                        <td colSpan={2}>Issue Date &amp; Time</td>
                        <td colSpan={3}>Route</td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                        <td colSpan={12}></td>
                        <td colSpan={2}>Booking Date & Time</td>
                        <td colSpan={2}>Issue Date & Time</td>
                        <td colSpan={3}>Re-Issue Route</td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                      </tr>
                      <tr>
                        <th>SL</th>
                        <th>User ID</th>
                        <th style={{ position: "sticky", left: "0" }}>
                          User Name
                        </th>
                        <th>Booking ID</th>
                        <th>Pax Name</th>
                        <th>Pax Type</th>
                        <th>Ticket Number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Departure City</th>
                        <th>Arrival City</th>
                        <th>Details</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Trip Type</th>
                        <th>Carrier</th>
                        <th>Supplier</th>
                        <th>Airline PNR</th>
                        <th>Supplier PNR</th>
                        <th>Public Gross Fare</th>
                        <th>Total Add-On Charge</th>
                        <th>Previous Sub-Total</th>
                        <th>Offer Discount</th>
                        <th>Special Discount</th>
                        <th>Public Net Fare</th>
                        <th>Reissue Ticket Number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Departure City</th>
                        <th>Arrival City</th>
                        <th>Details</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Re-issue Type</th>
                        <th>Segment Count</th>
                        <th>Airline</th>
                        <th>Supplier</th>
                        <th>Airline PNR</th>
                        <th>Supplier PNR</th>
                        <th>Re-issued Public Gross Fare</th>
                        <th>Reissued Add-ons</th>
                        <th>Reissued Sub-Total</th>
                        <th>Public Price Difference</th>
                        <th>Total Re-Issue Penalty</th>
                        <th>FirstTrip Service Charge for Re-Issue</th>
                        <th>Other Charges for Re-Issue</th>
                        <th>Re-Issue Invoice Amount</th>
                        <th>Ticket Status</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <tbody>
                        {allData?.data?.data?.length === 0 && <TableEmptyMessage />}
                        {allData?.data?.data?.map((data, i) => (
                          <React.Fragment key={i}>
                            <tr>
                              <td>{(page - 1) * size + (i + 1)}</td>
                              <td>{data?.userId}</td>
                              <td className="frozen-column">
                                {data?.userName}
                              </td>
                              <td>{data?.bookingId}</td>
                              <td>{data?.leadPax}</td>
                              <td>{data?.paxType}</td>
                              <td>{data?.ticketNumber}</td>
                              <td>{dateFormatter(data?.bookingDate)}</td>
                              <td>{timeFormatter(data?.bookingDate)}</td>
                              <td>{dateFormatter(data?.issueDate)}</td>
                              <td>{timeFormatter(data?.issueDate)}</td>
                              <td>{data?.departureCity}</td>
                              <td>{data?.arrivalCity}</td>
                              <td>{data?.route}</td>
                              <td>{dateFormatter(data?.departureDate)}</td>
                              <td>{timeFormatter(data?.departureDate)}</td>
                              <td>{dateFormatter(data?.arrivalDate)}</td>
                              <td>{timeFormatter(data?.arrivalDate)}</td>
                              <td>{data?.tripType}</td>
                              <td>{data?.carrier}</td>
                              <td>{data?.supplier}</td>
                              <td>{data?.airLinePNR}</td>
                              <td>{data?.supplierPNR}</td>
                              <td>{data?.publicGrossFare}</td>
                              <td>{data?.totalAddOnCharge}</td>
                              <td>{data?.previousSubTotal}</td>
                              <td>{data?.offerDiscount}</td>
                              <td>{data?.specialDiscount}</td>
                              <td>{data?.publicNetFare}</td>
                              <td>{data?.reissueTicketNumber}</td>
                              <td>{dateFormatter(data?.reissueBookingDate)}</td>
                              <td>{timeFormatter(data?.reissueBookingDate)}</td>
                              <td>{dateFormatter(data?.reissueIssueDate)}</td>
                              <td>{timeFormatter(data?.reissueIssueDate)}</td>
                              <td>{data?.reissueDepartureCity}</td>
                              <td>{data?.reissueArrivalCity}</td>
                              <td>{data?.reissueRouteDetails}</td>
                              <td>
                                {dateFormatter(data?.reissueDepartureDate)}
                              </td>
                              <td>
                                {timeFormatter(data?.reissueDepartureDate)}
                              </td>
                              <td>{dateFormatter(data?.reissueArrivalDate)}</td>
                              <td>{timeFormatter(data?.reissueArrivalDate)}</td>
                              <td>{data?.reissueTripType}</td>
                              <td>{data?.reissueSegmentCount}</td>
                              <td>{data?.reissueAirline}</td>
                              <td>{data?.reissueSupplier}</td>
                              <td>{data?.reissueAirLinePNR}</td>
                              <td>{data?.reissueSupplierPNR}</td>
                              <td>{data?.reissuedPublicGrossFare}</td>
                              <td>{data?.reissuedAddOns}</td>
                              <td>{data?.reissuedSubTotal}</td>
                              <td>{data?.publicPriceDifference}</td>
                              <td>{data?.totalReIssuePenalty}</td>
                              <td>{data?.firstTripServiceChargeforReIssue}</td>
                              <td>{data?.otherChargesforReIssue}</td>
                              <td>{data?.reIssueInvoiceAmount}</td>
                              <td>{data?.ticketStatus}</td>
                            </tr>
                          </React.Fragment>
                        ))}
                      </tbody>
                    )}
                  </Table>

                  <TablePagination
                    totalPages={allData?.data?.totalPages}
                    totalRecords={allData?.data?.totalRecords}
                  />
                </Fragment>
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default ReissueReport;
