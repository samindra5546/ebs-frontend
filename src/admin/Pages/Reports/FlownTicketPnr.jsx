import React, { useRef, useState } from "react";
import { Fragment } from "react";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import useUrlPagination from "../../../hooks/useUrlPagination";
import { useQuery } from "@tanstack/react-query";
import FlownTicketPnrTable from "../../Components/Reports/FlownTicketPnr/FlownTicketPnrTable";
import { notifyError } from "../../Components/SharedLayouts/Toaster";
import { dateFormatter, getSubtractedDate } from "../../../utils/dateFormatter";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import moment from "moment";

const FlownTicketPnr = () => {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [bookingID, setBookingID] = useState("");
  const [getData, setGetData] = useState(false);
  const searchRef = useRef(null);
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();

  //getting all  data
  const {
    isLoading: allFlownTicketPnrLoading,
    refetch,
    data: { data: allFlownTicketPnrData = {} } = {},
  } = useQuery(
    [
      `/api/Report/GetFlownTicketReport?BookingID=${bookingID}&FromDate=${fromDate}&ToDate=${toDate}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        // Go one page back
        if (page > 1 && page * size - size >= data?.totalRecords) {
          setPage((page) => page - 1);
        }
      },
      onError: ({ response }) => {
        notifyError(response?.data?.message);
      },
    },
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setGetData(true);
  };

  const handleDays = (day) => {
    const data = {
      fromDate: dateFormatter(getSubtractedDate(day)),
      toDate: dateFormatter(new Date()),
    };
    setFromDate(data.fromDate);
    setToDate(data.toDate);
    setGetData(false);
  };

  const handleClear = () => {
    setFromDate("");
    setToDate("");
    setBookingID("");
    setGetData(false);
  };

  const download = (type) => {
    if (fromDate == "" || toDate == "") {
      notifyError("From Date & To Date are required");
      return;
    }
    if (confirm("Do you want to download?") == true) {
      globalAxiosInstance
        .get(
          `/api/Report/GetFlownTicketReportExport?Type=${type}&BookingID=${bookingID}&FromDate=${fromDate}&ToDate=${toDate}`,
          {
            headers: {
              "Content-Disposition": "attachment; filename=template.xlsx",
              "Content-Type":
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            },
            responseType: "arraybuffer",
          },
        )
        .then((response) => {
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement("a");
          link.href = url;
          if (type == "CSV") {
            link.setAttribute(
              "download",
              `FlownTicketReport-${moment().format(
                "YYYYMMDDHmmss",
              )}${Math.floor(Math.random() * 1000)}.csv`,
            );
          } else {
            link.setAttribute(
              "download",
              `FlownTicketReport-${moment().format(
                "YYYYMMDDHmmss",
              )}${Math.floor(Math.random() * 1000)}.xlsx`,
            );
          }
          document.body.appendChild(link);
          link.click();
        })
        .catch((error) => console.log(error));
    }
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Flown Ticket PNR" motherMenu="Reports" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Flown Ticket PNR Filter</h4>
        </div>
        <div className="card-body">
          <form action="" onSubmit={handleSubmit}>
            <div className="row">
              {/* inputs section */}
              <div className="col-md-6">
                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group mb-3 row">
                      <label className="col-lg-4 col-form-label">
                        From Date:
                      </label>
                      <div className="col-lg-6">
                        <input
                          type="date"
                          className="form-control"
                          onChange={(e) => setFromDate(e.target.value)}
                          required
                          value={fromDate}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group mb-3 row">
                      <label className="col-lg-4 col-form-label">
                        To Date:
                      </label>
                      <div className="col-lg-6">
                        <input
                          type="date"
                          className="form-control"
                          onChange={(e) => setToDate(e.target.value)}
                          required
                          value={toDate}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="row px-4">
                  <div className="offset-md-4 col-md-6">
                    <div className="form-group mb-3 row">
                      <label className="col-lg-4 col-form-label">
                        Booking ID
                      </label>
                      <div className="col-lg-6">
                        <input
                          type="text"
                          className="form-control"
                          onChange={(e) => setBookingID(e.target.value)}
                          placeholder="Booking ID"
                          value={bookingID}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-2">
                    <button type="submit" className="btn btn-primary">
                      Search
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              {/* lower section */}
              <div className="col-md-6">
                <div className="form-group mb-3  gap-2">
                  <div className="ms-auto d-flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleDays(1)}
                      className="btn btn-primary"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDays(7)}
                      className="btn btn-primary"
                    >
                      7 Days
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDays(30)}
                      className="btn btn-primary"
                    >
                      30 Days
                    </button>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="btn btn-warning"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="ms-auto d-flex gap-2 float-end">
                  <button
                    type="button"
                    onClick={() => download("Excel")}
                    className="btn btn-primary"
                  >
                    Download Excel
                  </button>
                  <button
                    type="button"
                    onClick={() => download("CSV")}
                    className="btn btn-warning"
                  >
                    Download CSV
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Flown Ticket PNR Report</h4>
              {/* <TableSearchBar /> */}
            </div>
            {getData && (
              <div className="card-body">
                <FlownTicketPnrTable
                  allFlownTicketPnrData={allFlownTicketPnrData}
                  allFlownTicketPnrLoading={allFlownTicketPnrLoading}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default FlownTicketPnr;
