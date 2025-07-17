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

  //incoming filters
  const allFilters = location.state?.allFilters;

  const stepCounter = location.state?.stepCounter;
  const goBackRoute = location.state?.goBackRoute;

  return (
    <>
      <PageTitle
        activeMenu={CUST_SUM_REP}
        motherMenu={TITLE_TEXT}
        pageContent={CUST_SUM_REP}
        {...(stepCounter > 0
          ? {
              isBackCallback: () =>
                navigate(goBackRoute?.[stepCounter - 1], {
                  state: {
                    allFilters,
                    stepCounter: stepCounter - 1,
                    goBackRoute: goBackRoute?.slice(0, -1)
                  }
                })
            }
          : {})}
      />

      <GeneralReportDetails
        titleText={CUST_SUM_REP}
        postingKeyType={postingKeyTypes.Customer}
      />
    </>
  );
};

export default CustomerWiseSummaryReport;

