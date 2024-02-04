import React from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import TransactionReportFilter from '../../../components/reports/TransactionFilter/TransactionReportFilter';

const TransactionReports = () => {
  const { REPORT_TITLE_TXT, TRANSACTION_TXT } = BREADCRUMB_TEXT.report;
  return (
    <>
      <PageTitle
        activeMenu={TRANSACTION_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRANSACTION_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Transaction Report</h4>
            </div>
            <div className="card-body">
              <TransactionReportFilter />
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Transaction List</h4>
            </div>
            <div className="card-body"></div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TransactionReports;
