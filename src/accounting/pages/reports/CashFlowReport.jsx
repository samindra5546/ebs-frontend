import React from 'react';
import CreateCashFlowReport from '../../components/reports/CreateCashFlowReport';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import AccPageTitle from '../../components/common/AccPageTitle';

const { CASHFLOW_TXT, REPORT_TITLE_TXT } = BREADCRUMB_TEXT.report;

function CashFlowReport() {
  return (
    <>
      <AccPageTitle
        activeMenu={CASHFLOW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={CASHFLOW_TXT}
      />

      <CreateCashFlowReport />
    </>
  );
}
export default CashFlowReport;

