// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { isEmptyObject } from '@accounting/utils/commonFunc';

// --- local ---
import GeneralLedgerReportFilter from './GeneralLedgerReportFilter';
import LedgerReportGeneralPreview from './LedgerReportGeneralPreview';

const LedgerReportGeneral = () => {
  const {
    report: { LEDGER_TXT, REPORT_TITLE_TXT }
  } = BREADCRUMB_TEXT;

  const [params, setParams] = useState({});

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  // Arriving from another report (Ledger Summary, the party balances, Chart of
  // Accounts...): the filter it sent, and its parsed dimension items. The
  // filter refills its form from these and runs the report itself, so the
  // report always matches what the form shows.
  const {
    myFilters: incomingFilter,
    resolvedDimensions,
    isDeepNavigation,
    goBack
  } = useReportNavigation('generalLedgerReportFilter');

  useEffect(() => {
    if (!isEmptyObject(params)) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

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
            <AccordionHeader
              onClick={() => setIsAccordion0Open(!isAccordion0Open)}>
              <span className="fs-5 fw-bold">{LEDGER_TXT} Filters</span>
            </AccordionHeader>
            <AccordionBody>
              <GeneralLedgerReportFilter
                setFields={setParams}
                incoming={incomingFilter}
                resolvedDimensions={resolvedDimensions}
              />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion1Open ? '1' : null}>
          <AccordionItem eventKey="1" style={{ marginBottom: 0 }}>
            <AccordionHeader
              onClick={() => setIsAccordion1Open(!isAccordion1Open)}>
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
