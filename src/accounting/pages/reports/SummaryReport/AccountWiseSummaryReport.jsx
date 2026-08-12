import React, { useRef } from 'react';
import { postingKeyTypes } from '@accounting/utils/constants';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import GeneralReportDetails from './GeneralReportDetails';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import { useLocation, useNavigate } from 'react-router-dom';

const AccountWiseSummaryReport = () => {
  const {
    report: { BANK_ACC_SUM_REP },
    chequeManagement: { MOTHER_MENU }
  } = BREADCRUMB_TEXT;

  const location = useLocation();
  const navigate = useNavigate();

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];

  return (
    <>
      <AccPageTitle
        activeMenu={BANK_ACC_SUM_REP}
        motherMenu={MOTHER_MENU}
        pageContent={BANK_ACC_SUM_REP}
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
        titleText={BANK_ACC_SUM_REP}
        postingKeyType={postingKeyTypes.Bank}
      />
    </>
  );
};

export default AccountWiseSummaryReport;
