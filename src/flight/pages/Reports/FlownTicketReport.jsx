import React, { Fragment } from "react";
import { ReportFilter } from "../../components/Common/Filter/ReportFilter";
import { useGetAllFilterData } from "../../components/Common/Filter/useFilterData";
import FlownTicketReportTable from "../../components/Reports/FlownTicketReport/FlownTicketReportTable";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import useUrlPagination from "../../hooks/useUrlPagination";

const FlownTicketReport = () => {
  const { page, size, fromDate, toDate } = useUrlPagination();

  const title = "Flown Ticket Report";
  const topicName = "FlownTicketReport";

  const { isLoading, mainData } = useGetAllFilterData(
    topicName,
    fromDate,
    toDate,
    page,
    size,
    // getTermNames(),
  );

  return (
    <Fragment>
      <PageTitle activeMenu="Flown Ticket Report" motherMenu="Reports" />

      <div className="row">
        <div className="col-lg-12">
          <div className="col-lg-12">
            <ReportFilter title={title} topicName={topicName} />
          </div>
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Flown Ticket Report</h4>
              {/* <TableSearchBar /> */}
            </div>
            <div className="card-body">
              <FlownTicketReportTable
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

export default FlownTicketReport;
