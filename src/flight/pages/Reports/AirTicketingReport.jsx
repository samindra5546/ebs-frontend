import { Fragment, useState } from "react";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import * as yup from "yup";
import useUrlPagination from "../../hooks/useUrlPagination";
import { downloadExcelCsvFileGet } from "../../helpers/downloadExelCsvFile";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../components/SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../components/SharedLayouts/TableEmptyMessage";
import { dateFormatter, timeFormatter } from "../../../utilities/dateFormatter";
import TablePagination from "../../components/Common/TableComponents/TablePagination";

const AirTicketingReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const title = "Air Ticketing Report";
  const [apiUrl, setApiUrl] = useState("");

  const [downloadTypes] = useState([
    { id: "excel", name: "Excel" },
    { id: "csv", name: "CSV" },
  ]);

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFileGet({
      apiEndoint: `/api/Report/GetAirticketingReportExport?Type=${downloadType}${apiUrl}`,
      fileName: "AirTicketingReport",
      type: downloadType,
    });
  };

  //getting report data
  const { isLoading: allDataLoading, data: allData } = useQuery(
    [
      `/api/Report/GetAirTicketingReport?PageNumber=${page}&PageSize=${size}${apiUrl}`,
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

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header ">
              <h4 className="card-title">Air Ticketing Report Filter</h4>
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
                        <td colSpan={2}></td>
                        <td className="frozen-column"></td>
                        <td colSpan={2}></td>
                        <td colSpan={2}>Booking Date &amp; Time</td>
                        <td colSpan={2}>Issue Date &amp; Time</td>
                        <td colSpan={2}>Cancel Date &amp; Time</td>
                        <td colSpan={2}>Reissue Date &amp; Time</td>
                        <td colSpan={2}>Refund Date &amp; Time</td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                      </tr>
                      <tr>
                        <th>SL</th>
                        <th>User ID</th>
                        <th style={{ position: "sticky", left: "0" }}>
                          Pax Name
                        </th>
                        <th>Booking ID</th>
                        <th>Ticket Number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Departure City</th>
                        <th>Arrival City</th>
                        <th>Route</th>
                        <th>Category</th>
                        <th>Supplier PNR</th>
                        <th>Airline PNR</th>
                        <th>Carrier</th>
                        <th>Public Base Fare</th>
                        <th>Tax</th>
                        <th>Public Gross Fare</th>
                        <th>Ticket Status</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <tbody>
                        {allData?.data?.length === 0 && <TableEmptyMessage />}
                        {allData?.data?.data.map((data, i) => (
                          <Fragment key={i}>
                            <tr>
                              <td>{(page - 1) * size + (i + 1)}</td>
                              <td>{data?.userId}</td>
                              <td className="frozen-column">{data?.paxName}</td>
                              <td>{data?.bookingId}</td>
                              <td>{data?.ticketNumber}</td>
                              <td>{dateFormatter(data?.bookingDate)}</td>
                              <td>{timeFormatter(data?.bookingDate)}</td>
                              <td>{dateFormatter(data?.issueDate)}</td>
                              <td>{timeFormatter(data?.issueDate)}</td>
                              <td>{dateFormatter(data?.cancelationDate)}</td>
                              <td>{timeFormatter(data?.cancelationDate)}</td>
                              <td>{dateFormatter(data?.reissueDate)}</td>
                              <td>{timeFormatter(data?.reissueDate)}</td>
                              <td>{dateFormatter(data?.refundDate)}</td>
                              <td>{timeFormatter(data?.refundDate)}</td>
                              <td>{dateFormatter(data?.departureDate)}</td>
                              <td>{timeFormatter(data?.departureDate)}</td>
                              <td>{dateFormatter(data?.arrivalDate)}</td>
                              <td>{timeFormatter(data?.arrivalDate)}</td>
                              <td>{data?.route}</td>
                              <td>{data?.category}</td>
                              <td>{data?.supplierPNR}</td>
                              <td>{data?.airLinePNR}</td>
                              <td>{data?.carrier}</td>
                              <td>{data?.baseFare}</td>
                              <td>{data?.tax}</td>
                              <td>{data?.grossFare}</td>
                              <td>{data?.ticketStatus}</td>
                            </tr>
                          </Fragment>
                        ))}
                      </tbody>
                    )}
                  </Table>

                  <TablePagination
                    totalPages={allData?.totalPages}
                    totalRecords={allData?.totalRecords}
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

export default AirTicketingReport;
