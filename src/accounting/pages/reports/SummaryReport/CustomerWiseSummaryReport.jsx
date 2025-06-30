import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import GeneralReportDetails from './GeneralReportDetails';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { postingKeyTypes } from '../../../utils/constants';

const CustomerWiseSummaryReport = () => {
  const {
    report: { CUST_SUM_REP },
    accReceivable: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  return (
    <>
      <PageTitle
        activeMenu={CUST_SUM_REP}
        motherMenu={TITLE_TEXT}
        pageContent={CUST_SUM_REP}
      />

      <GeneralReportDetails
        titleText={CUST_SUM_REP}
        postingKeyType={postingKeyTypes.Customer}
      />
    </>
  );
};

export default CustomerWiseSummaryReport;

