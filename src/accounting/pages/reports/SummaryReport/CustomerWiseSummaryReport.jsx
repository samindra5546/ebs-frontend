import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import GeneralReportDetails from './GeneralReportDetails';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { postingKeyTypes } from '../../../utils/constants';
import useReportNavigation from '../../../hooks/useReportNavigation';

const CustomerWiseSummaryReport = () => {
  const {
    report: { CUST_SUM_REP },
    accReceivable: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  const { isDeepNavigation, goBack } = useReportNavigation('indicatorWiseReportFilter');

  return (
    <>
      <PageTitle
        activeMenu={CUST_SUM_REP}
        motherMenu={TITLE_TEXT}
        pageContent={CUST_SUM_REP}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />

      <GeneralReportDetails
        titleText={CUST_SUM_REP}
        postingKeyType={postingKeyTypes.Customer}
      />
    </>
  );
};

export default CustomerWiseSummaryReport;

