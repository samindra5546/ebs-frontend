import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import GeneralReportDetails from './GeneralReportDetails';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { postingKeyTypes } from '../../../utils/constants';
import { useLocation, useNavigate } from 'react-router-dom';

const CustomerWiseSummaryReport = () => {
  const {
    report: { CUST_SUM_REP },
    accReceivable: { TITLE_TEXT }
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
        activeMenu={CUST_SUM_REP}
        motherMenu={TITLE_TEXT}
        pageContent={CUST_SUM_REP}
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
        titleText={CUST_SUM_REP}
        postingKeyType={postingKeyTypes.Customer}
        filtering={filteringData}
      />
    </>
  );
};

export default CustomerWiseSummaryReport;

