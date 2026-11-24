import { useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';

import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useReportNavigation from '@accounting/hooks/useReportNavigation';

import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import StockSummaryFilter from './StockSummaryFilter';
import StockSummaryPreview from './StockSummaryPreview';

const StockSummaryReport = () => {
  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.stockSummaryReport;

  // The request saved before drilling into a product's history (present only
  // when coming back from there); frozen at mount, so the reference is stable.
  const { myFilters, rowIdentity } = useReportNavigation(
    'stockReportPageFilter'
  );
  const savedFilter = Object.keys(myFilters).length > 0 ? myFilters : null;
  // Coming back, the preview must be open even when the request had no filters.
  const isReturning = Boolean(savedFilter) || rowIdentity !== undefined;

  const [params, setParams] = useState(savedFilter ?? {});
  const [isAccordion0Open, setIsAccordion0Open] = useState(!isReturning);
  const [isAccordion1Open, setIsAccordion1Open] = useState(isReturning);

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
              <StockSummaryFilter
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
              <StockSummaryPreview params={params} />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

export default StockSummaryReport;
