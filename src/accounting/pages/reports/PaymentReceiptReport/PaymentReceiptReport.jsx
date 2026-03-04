import React, { useState } from 'react';
import AccPageTitle from '../../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import PaymentReceiptReportPreview from './PaymentReceiptReportPreview';

const PaymentReceiptReport = () => {
  const {
    PR_REPORT,
    REPORT_TITLE_TXT,
    PR_REPORT_FILTER_TXT,
    PR_REPORT_PREVIEW_TXT
  } = BREADCRUMB_TEXT.report;

  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  return (
    <>
      <AccPageTitle
        activeMenu={PR_REPORT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={PR_REPORT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{PR_REPORT_FILTER_TXT}</span>
                </AccordionHeader>
                <AccordionBody>
                  <div>test</div>
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '1' : null}>
              <AccordionItem eventKey="1">
                <AccordionHeader onClick={handleAccordion1Toggle}>
                  <span className="fs-5 fw-bold">{PR_REPORT_PREVIEW_TXT}</span>
                </AccordionHeader>
                <AccordionBody>
                  <PaymentReceiptReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </>
  );
};

export default PaymentReceiptReport;

