import React from 'react';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import RequisitionFilter from '../../accounting/components/reports/RequisitionFilter/RequisitionFilter';

const RequisitionReports = () => {

    const { REQUISITION_TITLE__TXT, REQUISITION_REPORTS_TXT } = BREADCRUMB_TEXT;

  return (
    <>
    <PageTitle
      activeMenu={REQUISITION_REPORTS_TXT}
      motherMenu={REQUISITION_TITLE__TXT}
      pageContent={REQUISITION_REPORTS_TXT}
    />
    <div className="row">
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Requisition Reports</h4>
          </div>
          <div className="card-body">
            <RequisitionFilter/>
          </div>
        </div>
      </div>
      
    </div>
  </>
  )
}

export default RequisitionReports