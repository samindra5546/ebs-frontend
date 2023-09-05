import React, { Fragment } from "react";
import useUrlPagination from "../../../hooks/useUrlPagination";
import { Filter } from "../../Components/Common/Filter/Filter";
import { useGetAllFilterData } from "../../Components/Common/Filter/useFilterData";
import ReissueReportTable from "../../Components/Reports/Reissue/ReissueReportTable";
import PageTitle from "../../Components/SharedLayouts/PageTitle";

const ReissueReport = () => {
  const { page, size, getTermNames } = useUrlPagination();

  const title = "Reissue Report";
  const topicName = "ReissueReport"; // used for url name

  const { isLoading, mainData } = useGetAllFilterData(
    topicName,
    page,
    size,
    getTermNames(),
  );
  return (
    <Fragment>
      <PageTitle activeMenu="Reissue Report" motherMenu="Reports" />

      <div className="row">
        <div className="col-lg-12">
          <Filter title={title} topicName={topicName} />
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title col-lg-8">{title}</h4>
              {/* <TableSearchBar /> */}
            </div>
            <div className="card-body">
              <ReissueReportTable
                allReissueReportData={mainData}
                allReissueReportLoading={isLoading}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default ReissueReport;
