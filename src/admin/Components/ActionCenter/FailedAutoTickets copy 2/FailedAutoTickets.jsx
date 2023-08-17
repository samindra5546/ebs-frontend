import React, { useRef, useState } from "react";
import { Fragment } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import FailedAutoTicketsTable from "./FailedAutoTicketsTable";
import { useQuery } from "@tanstack/react-query";

const FailedAutoTickets = () => {
  const searchRef = useRef(null);
  const { page, size, setPage, setSize } = useUrlPagination();
  const [searchParam, setSearchParam] = useState("");

  //getting all users data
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
      <PageTitle activeMenu="Failed Auto Tickets" motherMenu="Action Center" />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Failed Auto Tickets</h4>
              <TableSearchBar
                searchRef={searchRef}
                searchParam={searchParam}
                setSearchParam={setSearchParam}
                setPage={setPage}
              />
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

export default FailedAutoTickets;
