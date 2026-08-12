import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { postingKeyTypes } from '@accounting/utils/constants';

import GeneralReportDetails from './GeneralReportDetails';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useReportNavigation from '@accounting/hooks/useReportNavigation';

const SupplierWiseSummaryReport = () => {
  const {
    report: { SUP_SUM_REP },
    accPayable: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  const { isDeepNavigation, goBack } = useReportNavigation(
    'indicatorWiseReportFilter'
  );

  return (
    <>
      <AccPageTitle
        activeMenu={SUP_SUM_REP}
        motherMenu={TITLE_TEXT}
        pageContent={SUP_SUM_REP}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />

      <GeneralReportDetails
        titleText={SUP_SUM_REP}
        postingKeyType={postingKeyTypes.Vendor}
      />
    </>
  );
};

export default SupplierWiseSummaryReport;
