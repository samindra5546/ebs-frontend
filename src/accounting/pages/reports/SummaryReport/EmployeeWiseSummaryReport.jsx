import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { postingKeyTypes } from '@accounting/utils/constants';

import GeneralReportDetails from './GeneralReportDetails';

/**
 * Employee Wise Summary Report.
 *
 * Same thin-wrapper shape as its Supplier/Customer/Bank siblings: everything
 * type-specific (dropdown endpoint, column label, the Activity drill-down
 * target) is resolved inside GeneralReportDetails from `postingKeyType`, so
 * this file only supplies the breadcrumb and the type.
 *
 * Shares the `indicatorWiseReportFilter` navigation key with the other summary
 * reports - deliberate, matching them exactly: one summary report is open at a
 * time, so a single key is enough and drilling back restores whichever one the
 * user came from.
 */
const EmployeeWiseSummaryReport = () => {
  const {
    report: { EMP_SUM_REP },
    employee: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  const { isDeepNavigation, goBack } = useReportNavigation(
    'indicatorWiseReportFilter'
  );

  return (
    <>
      <AccPageTitle
        activeMenu={EMP_SUM_REP}
        motherMenu={TITLE_TEXT}
        pageContent={EMP_SUM_REP}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />

      <GeneralReportDetails
        titleText={EMP_SUM_REP}
        postingKeyType={postingKeyTypes.Employee}
      />
    </>
  );
};

export default EmployeeWiseSummaryReport;
