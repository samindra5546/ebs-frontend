import { Fragment } from "react";
import { useGetAllFilterData } from "../../Common/Filter/useFilterData";
import PageTitle from "../../SharedLayouts/PageTitle";

import useUrlPagination from "../../../hooks/useUrlPagination";

import { ReportFilter } from "../../Common/Filter/ReportFilter";
import { RouteWiseReportTable } from "./RouteWiseReportTable";

const RouteWiseReport = () => {
  const { page, size, fromDate, toDate } = useUrlPagination();

  const title = "Route Wise Report";
  const topicName = "RouteWiseReport"; // used for url name

  // Get All Query

  const { isLoading, mainData } = useGetAllFilterData(
    topicName,
    fromDate,
    toDate,
    page,
    size,
    // getTermNames(),
  );

  const mainDatas = [
    {
      route: "DAC-KHU",
      airline: "",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "",
      airline: "BG",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "",
      airline: "BG",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "DAC-KHU",
      airline: "",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "",
      airline: "BG",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "",
      airline: "BG",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "",
      airline: "BG",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "DAC-KHU",
      airline: "",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "",
      airline: "BG",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "DAC-KHU",
      airline: "",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
    {
      route: "",
      airline: "BG",
      sales: 1000,
      salesContribution: "52%",
      numberOfTicket: 10,
      sumOfTicketCount: "55%",
      totalSegment: 100,
    },
  ];

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />
      <div className="row">
        <div className="col-lg-12">
          <ReportFilter title={title} topicName={topicName} />
        </div>

        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">{title} List</h4>
            </div>
            <div className="card-body">
              <RouteWiseReportTable
                allFilterData={mainDatas}
                filterDataLoading={isLoading}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default RouteWiseReport;
