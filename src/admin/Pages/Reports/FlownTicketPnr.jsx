import React, { useRef, useState } from "react";
import { Fragment } from "react";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import useUrlPagination from "../../../hooks/useUrlPagination";
import { useQuery } from "@tanstack/react-query";
import FlownTicketPnrTable from "../../Components/Reports/FlownTicketPnr/FlownTicketPnrTable";
import { notifyError } from "../../Components/SharedLayouts/Toaster";

const FlownTicketPnr = () => {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [getData, setGetData] = useState(false);
  const searchRef = useRef(null);
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();

  //getting all  data
  const {
    isLoading: allFailedAutoTicketLoading,
    refetch,
    data: { data: allFlownTicketPnrData = {} } = {},
  } = useQuery(
    [
      `/api/Report/GetFlownTicketReport?FromDate=${fromDate}&ToDate=${toDate}&PageNumber=${page}&PageSize=${size}`,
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
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("--handleSub");
    console.log(fromDate);
    console.log(toDate);
    setGetData(true);
    console.log(getData);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Flown Ticket PNR" motherMenu="Reports" />

      <div className="card">
        <div className="card-body">
          <form action="" onSubmit={handleSubmit}>
            <div class="row">
              <div class="col-4 d-flex offset-1">
                <label className="w-25">From Date:</label>
                <input
                  type="date"
                  onChange={(e) => setFromDate(e.target.value)}
                  required
                  className="form-control"
                />
              </div>
              <div class="col-4 d-flex">
                <label className="w-25">To Date:</label>
                <input
                  type="date"
                  onChange={(e) => setToDate(e.target.value)}
                  required
                  className="form-control"
                />
              </div>
              <div class="col-2">
                <button className="btn btn-primary">Submit</button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Flown Ticket PNR</h4>
              <TableSearchBar />
            </div>
            {getData && (
              <div className="card-body">
                <FlownTicketPnrTable
                  allFlownTicketPnrData={allFlownTicketPnrData}
                  allFailedAutoTicketLoading={allFailedAutoTicketLoading}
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
