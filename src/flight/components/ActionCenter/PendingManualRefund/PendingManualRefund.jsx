import { useQuery } from "@tanstack/react-query";
import React, { Fragment } from "react";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import PendingManualRefundTable from "./PendingManualRefundTable";

const PendingManualRefund = () => {
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all  data
  const {
    isLoading: allPendingManualRefundLoading,
    data: { data: allPendingManualRefundData = {} } = {},
  } = useQuery(
    [
      `/api/PendingManualRefund/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  return (
    <Fragment>
      <PageTitle
        activeMenu="Pending Manual Refund"
        motherMenu="Action Center"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title col-lg-8">Pending Manual Refund</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <PendingManualRefundTable
                allPendingManualRefundData={allPendingManualRefundData}
                allPendingManualRefundLoading={allPendingManualRefundLoading}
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

export default PendingManualRefund;
