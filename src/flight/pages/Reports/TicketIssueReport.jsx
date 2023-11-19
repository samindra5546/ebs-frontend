import { Fragment, useState } from "react";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import useUrlPagination from "../../hooks/useUrlPagination";
import * as yup from "yup";
import { downloadExcelCsvFileGet } from "../../helpers/downloadExelCsvFile";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import TablePagination from "../../components/Common/TableComponents/TablePagination";
import { dateFormatter, timeFormatter } from "../../../utilities/dateFormatter";
import TableLoaderSkeleton from "../../components/SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../components/SharedLayouts/TableEmptyMessage";
import { Table } from "react-bootstrap";

const TicketIssueReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const title = "Ticket Issue Report";
  const [apiUrl, setApiUrl] = useState("");

  const [downloadTypes] = useState([
    { id: "excel", name: "Excel" },
    { id: "csv", name: "CSV" },
  ]);

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFileGet({
      apiEndoint: `/api/Report/GetTicketIssueReportExport?Type=${downloadType}${apiUrl}`,
      fileName: "TicketIssueReport",
      type: downloadType,
    });
  };

  //getting report data
  const { isLoading: allDataLoading, data: allData } = useQuery(
    [
      `/api/Report/GetTicketIssueReport?PageNumber=${page}&PageSize=${size}${apiUrl}`,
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
      `&FromDate=${data.fromDate}&ToDate=${data.toDate}&BookingId=${data.bookingId}&UserId=${data.userId}&TicketNumber=${data.ticketNumber}&AirlinePNR=${data.airlinePNR}&SupplierPNR=${data.supplierPNR}`,
    );
  };

  const paxLength = allData?.data?.data?.map((data) => data.paxInfoList.length);

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header">
              <h4 className="card-title">Ticket Issue Report Filter</h4>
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
            {/* new filter end  */}
            <div className="card-body">
              {allData?.data?.data && apiUrl && (
                <Fragment>
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered"
                  >
                    <thead className="thead-primary text-center">
                      <tr style={{ whiteSpace: "nowrap", fontWeight: "bold" }}>
                        <td rowSpan={3}>SL</td>
                        <td colSpan={3}>Sales Details</td>
                        <td colSpan={4}>User Info</td>
                        <td colSpan={14}>Ticket Info</td>
                        <td colSpan={6}>Passenger Info</td>
                        <td colSpan={15}>Flight Info</td>
                        <td colSpan={2}></td>
                      </tr>
                      <tr>
                        <th rowSpan={2}>Document ID</th>
                        <th rowSpan={2}>Document Type</th>
                        <th rowSpan={2}>Purpose</th>
                        <th rowSpan={2}>User ID</th>
                        <th rowSpan={2}>User Name</th>
                        <th rowSpan={2}>User Mobile</th>
                        <th rowSpan={2}>User Email</th>
                        <th rowSpan={2}>Booking ID</th>
                        <th colSpan={3}>Posting Info</th>
                        <th colSpan={2}>Booking Date &amp; Time</th>
                        <th colSpan={2}>Issue Date &amp; Time</th>
                        <th rowSpan={2}>Trip Type</th>
                        <th colSpan={2}>Supplier Info</th>
                        <th rowSpan={2}>Supplier PNR</th>
                        <th rowSpan={2}>Airline PNR</th>
                        <th rowSpan={2}>Ticket Count</th>
                        <th rowSpan={2}>E-Ticket Number</th>
                        <th rowSpan={2}>Name</th>
                        <th rowSpan={2}>Mobile</th>
                        <th rowSpan={2}>Email</th>
                        <th rowSpan={2}>Type</th>
                        <th rowSpan={2}>Passport/Docs</th>
                        <th colSpan={3}>Route</th>
                        <th rowSpan={2}>Category</th>
                        <th rowSpan={2}>Stops Over</th>
                        <th rowSpan={2}>Segment Count</th>
                        <th rowSpan={2}>Total Segment</th>
                        <th colSpan={2}>All Departures</th>
                        <th colSpan={2}>All Arrivals</th>
                        <th rowSpan={2}>Carrier</th>
                        <th rowSpan={2}>Cabin Class</th>
                        <th rowSpan={2}>RBD</th>
                        <th rowSpan={2}>Ticket Status</th>
                        <th rowSpan={2}>Sub Total Per Ticket</th>
                        <th rowSpan={2}>Sub Total PNR</th>
                      </tr>
                      <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>User</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Supplier Name</th>
                        <th>Supplier Type</th>
                        <th>Departure City</th>
                        <th>Arrival City </th>
                        <th>Details</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <tbody>
                        {allData?.data?.data?.length === 0 && (
                          <TableEmptyMessage />
                        )}
                        {allData?.data?.data?.map((data, i) => (
                          <Fragment key={i}>
                            <tr>
                              <td rowSpan={paxLength[i] + 1}>
                                {(page - 1) * size + (i + 1)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.documentId}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.documentType}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.purpose}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>{data?.userId}</td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.userName}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.userMobile}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.userEmail}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.bookingId}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {dateFormatter(data?.postingDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {timeFormatter(data?.postingDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>{data?.user}</td>
                              <td rowSpan={paxLength[i] + 1}>
                                {dateFormatter(data?.bookingDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {timeFormatter(data?.bookingDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {dateFormatter(data?.issueDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {timeFormatter(data?.issueDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.tripType}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.supplierName}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.supplierType}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.supplierPNR}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.airlinePNR}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.ticketCount}
                              </td>
                            </tr>
                            {data.paxInfoList.map((pax, index) => (
                              <tr key={index}>
                                {index === 0 ? (
                                  <>
                                    <td>{pax.ticketNumber}</td>
                                    <td>{pax.paxName}</td>
                                    <td>{pax.paxMobile}</td>
                                    <td>{pax.paxEmail}</td>
                                    <td>{pax.paxType}</td>
                                    <td>{pax.paxPassport}</td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.departureCity}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.arrivalCity}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.routeDetails}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.category}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.stopsOver}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.segmentCount}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.totalSegment}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {dateFormatter(data?.departureDate)}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {timeFormatter(data?.departureDate)}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {dateFormatter(data?.arrivalDate)}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {timeFormatter(data?.arrivalDate)}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.carrier}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.cabinClass}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.rbd}
                                    </td>
                                    <td>{pax.ticketStatus}</td>
                                    <td>{pax.subTotalPerTicket}</td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data.subTotalPNR}
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td>{pax.ticketNumber}</td>
                                    <td>{pax.paxName}</td>
                                    <td>{pax.paxMobile}</td>
                                    <td>{pax.paxEmail}</td>
                                    <td>{pax.paxType}</td>
                                    <td>{pax.paxPassport}</td>
                                    <td>{pax.ticketStatus}</td>
                                    <td>{pax.subTotalPerTicket}</td>
                                  </>
                                )}
                              </tr>
                            ))}
                          </Fragment>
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

export default TicketIssueReport;

