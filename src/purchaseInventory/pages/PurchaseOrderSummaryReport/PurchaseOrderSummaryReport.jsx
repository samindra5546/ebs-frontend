import { useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';

import AccPageTitle from '@accounting/components/common/AccPageTitle';

import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import PurchaseOrderSummaryFilter from './PurchaseOrderSummaryFilter';
import PurchaseOrderSummaryPreview from './PurchaseOrderSummaryPreview';

const PurchaseOrderSummaryReport = () => {
  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.purchaseOrderSummaryReport;

  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const handleFilterSubmit = (payload) => {
    setParams(payload);
    setIsAccordion0Open(false);
    setIsAccordion1Open(true);
  };

  const handleAccordion0Toggle = () => setIsAccordion0Open((prev) => !prev);
  const handleAccordion1Toggle = () => setIsAccordion1Open((prev) => !prev);

  return (
    <>
      <AccPageTitle
        activeMenu={ACTIVE_MENU}
        motherMenu={MOTHER_MENU}
        pageContent={LIST}
      />

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion0Open ? '0' : null}>
          <AccordionItem eventKey="0" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion0Toggle}>
              <span className="fs-5 fw-bold">{LIST} Filters</span>
            </AccordionHeader>
            <AccordionBody>
              <PurchaseOrderSummaryFilter
                setFields={handleFilterSubmit}
                filtering={params}
              />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion1Open ? '1' : null}>
          <AccordionItem eventKey="1" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion1Toggle}>
              <span className="fs-5 fw-bold">{LIST} Preview</span>
            </AccordionHeader>
            <AccordionBody>
              <PurchaseOrderSummaryPreview params={params} />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

export default PurchaseOrderSummaryReport;
