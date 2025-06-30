import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { postingKeyTypes } from '../../../utils/constants';

import GeneralReportDetails from './GeneralReportDetails';

const SupplierWiseSummaryReport = () => {
  const {
    report: { SUP_SUM_REP },
    accPayable: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  return (
    <>
      <PageTitle
        activeMenu={SUP_SUM_REP}
        motherMenu={TITLE_TEXT}
        pageContent={SUP_SUM_REP}
      />

      <GeneralReportDetails
        titleText={SUP_SUM_REP}
        postingKeyType={postingKeyTypes.Vendor}
      />
    </>
  );
};

export default SupplierWiseSummaryReport;

