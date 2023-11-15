import React, { Fragment } from "react";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import CreateDayOpenClose from "../../components/periodicalprocess/CreateDayOpenClose";
import { BREADCRUMB_TEXT } from "../../utils/breadcrumbText";

const { PPROCESS_TITLE_TXT, DAYOC_TXT } = BREADCRUMB_TEXT.pprocess;

const DayOpenClose = () => {
  return (
    <Fragment>
      <PageTitle
        activeMenu={DAYOC_TXT}
        motherMenu={PPROCESS_TITLE_TXT}
        pageContent={DAYOC_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* <div className="card-header fs-3">Financial Report</div> */}
            <CreateDayOpenClose />
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default DayOpenClose;
