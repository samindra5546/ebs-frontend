import React, { Fragment, useState } from "react";
import ReissueReportTable from "../../components/Reports/Reissue/ReissueReportTable";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import useUrlPagination from "../../hooks/useUrlPagination";
import { downloadExcelCsvFileGet } from "../../helpers/downloadExelCsvFile";
import { useQuery } from "@tanstack/react-query";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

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
                <ReissueReportTable
                  allReissueReportData={allData?.data}
                  allReissueReportLoading={allDataLoading}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default ReissueReport;
