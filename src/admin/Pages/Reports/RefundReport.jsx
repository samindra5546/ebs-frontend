import React, { Fragment } from "react";
import useUrlPagination from "../../../hooks/useUrlPagination";
import { useGetAllFilterData } from "../../Components/Common/Filter/useFilterData";
import RefundReportTable from "../../Components/Reports/Refund/RefundReportTable";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import { ReportFilter } from "../../Components/Common/Filter/ReportFilter";

const RefundReport = () => {
  const { page, size, fromDate, toDate } = useUrlPagination();

  const title = "Refund Report";
  const topicName = "RefundReport"; // used for url name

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
      <PageTitle activeMenu="Refund Report" motherMenu="Reports" />
      <div className="row">
        <div className="col-lg-12">
          <div className="col-lg-12">
            <ReportFilter title={title} topicName={topicName} />
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">{title}</h4>
              {/* <TableSearchBar /> */}
            </div>
            <div className="card-body">
              <RefundReportTable
                allRefundReportData={mainData}
                allRefundReportLoading={isLoading}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default RefundReport;
