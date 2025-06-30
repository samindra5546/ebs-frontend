import React from 'react';
import { postingKeyTypes } from '../../../utils/constants';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import GeneralReportDetails from './GeneralReportDetails';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';

const AccountWiseSummaryReport = () => {
  const {
    report: { BANK_ACC_SUM_REP },
    chequeManagement: { MOTHER_MENU }
  } = BREADCRUMB_TEXT;

  return (
    <>
      <PageTitle
        activeMenu={BANK_ACC_SUM_REP}
        motherMenu={MOTHER_MENU}
        pageContent={BANK_ACC_SUM_REP}
      />

      <GeneralReportDetails
        titleText={BANK_ACC_SUM_REP}
        postingKeyType={postingKeyTypes.Bank}
      />
    </>
  );
};

export default AccountWiseSummaryReport;

