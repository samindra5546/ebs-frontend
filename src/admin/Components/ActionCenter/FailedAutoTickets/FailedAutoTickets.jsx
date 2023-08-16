import React, { useRef, useState } from "react";
import { Fragment } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import useUrlPagination from "../../../../hooks/useUrlPagination";

const FailedAutoTickets = () => {
  const searchRef = useRef(null);
  const { page, size, setPage, setSize } = useUrlPagination();
  const [searchParam, setSearchParam] = useState("");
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
            <div className="card-body"></div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default FailedAutoTickets;
