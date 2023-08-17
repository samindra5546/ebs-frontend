import React, { useRef, useState } from "react";
import { Fragment } from "react";
import { useQuery } from "@tanstack/react-query";
import PageTitle from "../../SharedLayouts/PageTitle";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import ExpiredBookingsTable from "./ExpiredBookingsTable";
import useUrlPagination from "../../../../hooks/useUrlPagination";

const ExpiredBookings = () => {
  const searchRef = useRef(null);
  const { page, size, setPage, setSize } = useUrlPagination();
  const [searchParam, setSearchParam] = useState("");

  //getting all data
  const {
    isLoading: allExpiredBookingLoading,
    refetch,
    data: { data: allExpiredBookingData = {} } = {},
  } = useQuery(
    [
      `/api/ExpiredBooking/GetAll?BookingId=${searchParam}&PageNumber=${page}&PageSize=${size}`,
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
      <PageTitle activeMenu="Expired Bookings" motherMenu="Action Center" />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Expired Bookings</h4>
              <TableSearchBar
                searchRef={searchRef}
                searchParam={searchParam}
                setSearchParam={setSearchParam}
                setPage={setPage}
              />
            </div>
            <div className="card-body">
              <ExpiredBookingsTable
                allExpiredBookingData={allExpiredBookingData}
                allExpiredBookingLoading={allExpiredBookingLoading}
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

export default ExpiredBookings;
