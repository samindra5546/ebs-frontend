import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import useGET from '@accounting/hooks/use-get.hook';
import { API } from '@accounting/api/endpoints';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import LedgerReportGeneralPreview from './LedgerReportGeneralPreview';
import GeneralLedgerReportFilter from './GeneralLedgerReportFilter';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useBranches from '../useBranches';
import { getPreselectedBranchArrOptions } from '../transactionHelper';
import { getActiveBranch } from '@/utilities/localStorage';

const LedgerReportGeneral = () => {
  const {
    report: { LEDGER_TXT, REPORT_TITLE_TXT }
  } = BREADCRUMB_TEXT;

  const [params, setParams] = useState({});

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const {
    myFilters: generalLedgerReportFilter,
    isDeepNavigation,
    goBack
  } = useReportNavigation('generalLedgerReportFilter');
  const selectedAccountType = generalLedgerReportFilter?.filteringAccountType;

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: documentTypes } = useGET(API.DOCUMENT_TYPES_DD);
  const documentTypesList =
    documentTypes?.data?.length > 0
      ? documentTypes?.data?.map((item) => ({
          label: `${item?.name}`,
          value: item?.id
        }))
      : [];

  const activeBranch = getActiveBranch();

  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?reconGlFor=${selectedAccountType}&branchIds=${activeBranch?.branchId}`,
    {},
    !!selectedAccountType
  );
  const transactionTypeList =
    spglDropDown?.data?.length > 0
      ? spglDropDown?.data?.map((item) => ({
          label: `${item?.name} (${item?.code})`,
          value: item?.id
        }))
      : [];

  useEffect(() => {
    if (!isEmptyObject(params)) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  const { operationalBranchesOnly } = useBranches();

  useEffect(() => {
    if (!isEmptyObject(generalLedgerReportFilter)) {
      const transformedFilteringParams = {
        ...generalLedgerReportFilter,
        documentTypeIds: documentTypesList,
        reconGlIds: transactionTypeList?.filter((item) =>
          generalLedgerReportFilter?.reconGlIds?.includes(item?.value)
        ),
        branchIds: getPreselectedBranchArrOptions(
          generalLedgerReportFilter?.branchIds,
          operationalBranchesOnly
        )
      };

      setParams(transformedFilteringParams);
    }
  }, [generalLedgerReportFilter, transactionTypeList?.length > 0]);

  return (
    <>
      <AccPageTitle
        activeMenu={LEDGER_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_TXT}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion0Open ? '0' : null}>
          <AccordionItem eventKey="0" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion0Toggle}>
              <span className="fs-5 fw-bold">{LEDGER_TXT} Filters</span>
            </AccordionHeader>
            <AccordionBody>
              <GeneralLedgerReportFilter
                setFields={setParams}
                incomingType={selectedAccountType}
                initialFiltering={generalLedgerReportFilter}
              />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion1Open ? '1' : null}>
          <AccordionItem eventKey="1" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion1Toggle}>
              <span className="fs-5 fw-bold">{LEDGER_TXT} Preview</span>
            </AccordionHeader>
            <AccordionBody>
              <LedgerReportGeneralPreview params={params} />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

export default LedgerReportGeneral;
