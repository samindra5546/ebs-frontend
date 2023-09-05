import React, { Fragment } from "react";
import useUrlPagination from "../../../hooks/useUrlPagination";
import { Filter } from "../../Components/Common/Filter/Filter";
import { useGetAllFilterData } from "../../Components/Common/Filter/useFilterData";
import FlownTicketPnrTable from "../../Components/Reports/FlownTicketPnr/FlownTicketPnrTable";
import PageTitle from "../../Components/SharedLayouts/PageTitle";

const FlownTicketPnr = () => {
  const { page, size, getTermNames } = useUrlPagination();

  const title = "Flown Ticket PNR";
  const topicName = "FlownTicketReport";

  const { isLoading, mainData } = useGetAllFilterData(
    topicName,
    page,
    size,
    getTermNames(),
  );

  return (
    <Fragment>
      <PageTitle activeMenu="Flown Ticket PNR" motherMenu="Reports" />

      <div className="row">
        <div className="col-lg-12">
          <div className="col-lg-12">
            <Filter title={title} topicName={topicName} />
          </div>
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Flown Ticket PNR Report</h4>
              {/* <TableSearchBar /> */}
            </div>
            <div className="card-body">
              <FlownTicketPnrTable
                allFlownTicketPnrData={mainData}
                allFlownTicketPnrLoading={isLoading}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default FlownTicketPnr;
