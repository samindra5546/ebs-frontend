// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Tab,
  Tabs
} from 'react-bootstrap';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- local ---
import BalanceSheetFilter from './BalanceSheetFilter';
import FinancialReportPreview from './FinancialReportPreview';
import { STATEMENT } from './financialReportConfig';
import IncomeStatementFilter from './IncomeStatementFilter';

// Breadcrumb text
const { REPORT_TITLE_TXT, FINANCE_TXT } = BREADCRUMB_TEXT.report;

/**
 * Financial report: Balance Sheet and Income Statement tabs, each a summary or
 * month-wise details report. Every tab is its own filter component with its
 * own form (BalanceSheetFilter / IncomeStatementFilter); both submit to the one
 * preview, which picks the endpoint from `reportType` and `reportView`.
 */
function FinancialReport() {
  // The request FinancialReportPreview saved before drilling into GL Summary
  // (present only when coming back from there), and its dimension items parsed
  // into form values. Both are frozen at mount, so their references are stable.
  // `myFilters` comes without the row-highlight `rowIdentity`, which the
  // preview reads from location.state itself - so it is no longer sent to the
  // report endpoint as a stray query param.
  const { myFilters, resolvedDimensions } = useReportNavigation(
    'financialReportPageFilter'
  );
  const savedFilter = Object.keys(myFilters).length > 0 ? myFilters : null;

  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [activeTab, setActiveTab] = useState(
    savedFilter?.reportType ?? STATEMENT.BALANCE_SHEET
  );
  // The saved request refills only the tab it came from, and only until the
  // user switches tabs.
  const [restoreFilter, setRestoreFilter] = useState(savedFilter ?? null);

  const { dimensionFields, dimensionLoading } = useCompanyDimensions();

  useEffect(() => {
    if (Object.keys(params).length > 0) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  // Back from GL Summary: show the report the user left.
  useEffect(() => {
    if (savedFilter) setParams(savedFilter);
  }, [savedFilter]);

  // `unmountOnExit` on the tabs: switching remounts the newly picked filter
  // with fresh defaults, so the two forms never carry values across.
  const handleTabSelect = (tab) => {
    setActiveTab(tab);
    setRestoreFilter(null);
  };

  const restoreFor = (statement) =>
    restoreFilter?.reportType === statement
      ? { filtering: restoreFilter, restoredDimensions: resolvedDimensions }
      : { filtering: null, restoredDimensions: null };

  const filterProps = {
    onSubmit: setParams,
    dimensionFields,
    dimensionLoading
  };

  return (
    <div>
      <AccPageTitle
        activeMenu={FINANCE_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={FINANCE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader
                  onClick={() => setIsAccordion0Open(!isAccordion0Open)}>
                  <span className="fs-5 fw-bold">Financial Report Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <Tabs
                    id="financial-statement"
                    activeKey={activeTab}
                    onSelect={handleTabSelect}
                    mountOnEnter
                    unmountOnExit
                    className="mb-3"
                    style={{ fontWeight: 'bold', fontSize: '15px' }}>
                    <Tab
                      eventKey={STATEMENT.BALANCE_SHEET}
                      title="Balance Sheet">
                      <BalanceSheetFilter
                        {...filterProps}
                        {...restoreFor(STATEMENT.BALANCE_SHEET)}
                      />
                    </Tab>

                    <Tab
                      eventKey={STATEMENT.INCOME_STATEMENT}
                      title="Income Statement">
                      <IncomeStatementFilter
                        {...filterProps}
                        {...restoreFor(STATEMENT.INCOME_STATEMENT)}
                      />
                    </Tab>
                  </Tabs>
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion1Open ? '1' : null}>
              <AccordionItem eventKey="1">
                <AccordionHeader
                  onClick={() => setIsAccordion1Open(!isAccordion1Open)}>
                  <span className="fs-5 fw-bold">Financial Report Preview</span>
                </AccordionHeader>
                <AccordionBody>
                  <FinancialReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FinancialReport;
