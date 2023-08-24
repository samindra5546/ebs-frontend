// import React from "react";

// const FlownTicketPnr = () => {
//   return <div>FlownTicketPnr</div>;
// };

// export default FlownTicketPnr;

import React, { useRef, useState } from "react";
import { Fragment } from "react";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import useUrlPagination from "../../../hooks/useUrlPagination";
import FailedAutoTicketsTable from "../../Components/ActionCenter/FailedAutoTickets/FailedAutoTicketsTable";
import { useQuery } from "@tanstack/react-query";
import { notifyError } from "../../Components/SharedLayouts/Toaster";

const FlownTicketPnr = () => {
  const searchRef = useRef(null);
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();

  //getting all  data
  const {
    isLoading: allFailedAutoTicketLoading,
    refetch,
    data: { data: allFailedAutoTicketData = {} } = {},
  } = useQuery(
    [
      `/api/FailedAutoTicket/GetAll?BookingId=${searchParam}&PageNumber=${page}&PageSize=${size}`,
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
  return (
    <Fragment>
      <PageTitle activeMenu="Flown Ticket PNR" motherMenu="Reports" />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Flown Ticket PNR</h4>
              {/* <TableSearchBar /> */}
            </div>
            <div className="card-body">
              <FailedAutoTicketsTable
                allFailedAutoTicketData={allFailedAutoTicketData}
                allFailedAutoTicketLoading={allFailedAutoTicketLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default FlownTicketPnr;
