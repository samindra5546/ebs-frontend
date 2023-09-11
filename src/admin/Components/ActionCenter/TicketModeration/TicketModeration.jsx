import { useQuery } from "@tanstack/react-query";
import React, { Fragment } from "react";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import TicketModerationTable from "./TicketModerationTable";

const TicketModeration = () => {
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all  data
  const {
    isLoading: allTicketModerationLoading,
    data: { data: allTicketModerationData = {} } = {},
  } = useQuery(
    [
      `/api/TicketModeration/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  return (
    <Fragment>
      <PageTitle activeMenu="Ticket Moderation" motherMenu="Action Center" />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Ticket Moderation</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <TicketModerationTable
                allTicketModerationData={allTicketModerationData}
                allTicketModerationLoading={allTicketModerationLoading}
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

export default TicketModeration;
