import { Fragment } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import { useGetAllFilterData } from "../../Common/Filter/useFilterData";

import useUrlPagination from "../../../../hooks/useUrlPagination";

import { VoidReportTable } from "./VoidReportTable";
import { Filter, termNames } from "../../Common/Filter/Filter";

const VoidReport = () => {
  const { page, size, getTermNames } = useUrlPagination();

  const title = "Void Report";
  const topicName = "VoidReport"; // used for url name

  // Get All Query

  const { isLoading, mainData } = useGetAllFilterData(
    topicName,
    page,
    size,
    getTermNames(),
  );

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />
      <div className="row">
        <div className="col-lg-12">
          <Filter
            title={title}
            topicName={topicName}
            terms={[termNames.bookingCode]}
          />
        </div>

        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">{title} List</h4>
            </div>
            <div className="card-body">
              <VoidReportTable
                allFilterData={mainData}
                filterDataLoading={isLoading}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default VoidReport;
