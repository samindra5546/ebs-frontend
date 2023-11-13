import React, { Fragment } from 'react'
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle'
import CreateDayOpenClose from '../../components/periodicalprocess/CreateDayOpenClose'

const DayOpenClose = () => {
  return (
    <Fragment>
      <PageTitle
        activeMenu="day-open-close"
        motherMenu="Central Configuration"
        pageContent="day-open-close"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* <div className="card-header fs-3">Financial Report</div> */}
            <CreateDayOpenClose  />
          </div>
        </div>
      </div>
    </Fragment>
  );
}


export default DayOpenClose


     

      