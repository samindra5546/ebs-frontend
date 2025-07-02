import React from 'react';
import { postingKeyTypes } from '../../../utils/constants';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import GeneralReportDetails from './GeneralReportDetails';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { useLocation, useNavigate } from 'react-router-dom';

const AccountWiseSummaryReport = () => {
  const {
    report: { BANK_ACC_SUM_REP },
    chequeManagement: { MOTHER_MENU }
  } = BREADCRUMB_TEXT;

  const location = useLocation();
  const navigate = useNavigate();

  const filteringData = location.state?.filtering;
  const financialReportPageFilter = location.state?.financialReportPageFilter;
  const summaryPageFilter = location.state?.summaryPageFilter;
  const trialBalanceReportPageFilter =
    location.state?.trialBalanceReportPageFilter;

  return (
    <>
      <PageTitle
        activeMenu={BANK_ACC_SUM_REP}
        motherMenu={MOTHER_MENU}
        pageContent={BANK_ACC_SUM_REP}
        {...(summaryPageFilter
          ? {
              isBackCallback: () =>
                navigate('/ledger-report-summary', {
                  state: {
                    summaryPageFilter,
                    financialReportPageFilter,
                    trialBalanceReportPageFilter
                  }
                })
            }
          : {})}
      />

      <GeneralReportDetails
        titleText={BANK_ACC_SUM_REP}
        postingKeyType={postingKeyTypes.Bank}
        filtering={filteringData}
      />
    </>
  );
};

export default AccountWiseSummaryReport;

