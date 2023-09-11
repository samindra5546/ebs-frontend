import { useQuery } from "@tanstack/react-query";
import React, { Fragment } from "react";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import ReissueRequestsTable from "./ReissueRequestsTable";

const ReissueRequests = () => {
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all  data
  const {
    isLoading: allReissueRequestsLoading,
    data: { data: allReissueRequestsData = {} } = {},
  } = useQuery(
    [
      `/api/ReIssueRequest/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );
  return (
    <Fragment>
      <PageTitle activeMenu="Re-Issue Requests" motherMenu="Action Center" />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Re-Issue Requests</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <ReissueRequestsTable
                allReissueRequestsData={allReissueRequestsData}
                allReissueRequestsLoading={allReissueRequestsLoading}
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

export default ReissueRequests;
