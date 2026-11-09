// --- third-party packages ---
import React, { useState, useEffect } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- local ---
import {
  DIMENSION_FIELD_COL,
  FULL_SECTION,
  HALF_SECTION
} from '../FilterComponents/reportFilterLayout';
import useBranches from '../useBranches';
import TrialBalanceReportFilter from './TrialBalanceReportFilter';
import TrialBalanceReportPreview from './TrialBalanceReportPreview';

const { REPORT_TITLE_TXT, TRIAL_BALANCE_TXT } = BREADCRUMB_TEXT.report;

// Checkboxes size to their text and sit in one row; the extra right padding
// on top of the row gutter keeps one label from running into the next box.
const CHECKBOX_COL = { xs: 'auto', className: 'pe-3' };

const TrialBalanceReport = () => {
  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const { myFilters: trialBalanceReportPageFilter, resolvedDimensions } =
    useReportNavigation('trialBalanceReportPageFilter');

  const { operationalBranchesOnly, isActiveBranchConsolidated } = useBranches();
  const { dimensionFields, dimensionLoading } = useCompanyDimensions();

  // Grouped by what each control DOES, the same way the Activity Report
  // filters are (see reportFilterLayout.js):
  //
  //   [ Report Options      | Period & Currency ]   behaviour | the required inputs
  //   [ Branch & Dimensions                     ]   narrowing, four across
  //
  // Only the grouping changed (2026-11-05) - every field keeps its name and
  // default, so the payload is the same. A field's own `col` overrides its
  // section's `fieldCol`.
  const sections = [
    {
      name: 'reportOptions',
      title: 'Report Options',
      ...HALF_SECTION,
      options: [
        {
          type: 'radioGroup',
          name: 'reportType',
          label: 'Report Type',
          col: { xs: 12 },
          options: [
            {
              label: 'Summary Report',
              value: 'summary'
            },
            {
              label: 'Details Report',
              value: 'details'
            }
          ]
        },
        {
          type: 'radioGroup',
          name: 'accType',
          label: 'Account Type',
          col: { xs: 12 },
          options: [
            {
              label: 'Parent GL',
              value: 'p'
            },
            {
              label: 'General Ledger',
              value: 'c'
            },
            {
              label: 'Both',
              value: ''
            }
          ]
        },
        // One inline row. With Unposted Entries is last on purpose: it hides
        // for the Details report, and at the end nothing shifts when it does.
        {
          type: 'checkbox',
          name: 'isIgnoreZero',
          text: 'Ignore Zero Balance',
          col: CHECKBOX_COL
        },
        {
          type: 'checkbox',
          name: 'isIgnoreClosingYear',
          text: 'Ignore Year Closing',
          col: CHECKBOX_COL
        },
        {
          type: 'checkbox',
          name: 'isWithUnposted',
          text: 'With Unposted Entries',
          summaryOnly: true,
          col: CHECKBOX_COL
        }
      ]
    },
    {
      name: 'period',
      title: 'Period & Currency',
      ...HALF_SECTION,
      options: [
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          required: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          required: true
        },
        {
          type: 'radioGroup',
          name: 'currencyCode',
          label: 'Currency',
          required: true,
          col: { xs: 12 }
        }
      ]
    },
    {
      name: 'dimensions',
      // Branches only render for a consolidated branch (see the filter).
      title: isActiveBranchConsolidated ? 'Branch & Dimensions' : 'Dimensions',
      ...FULL_SECTION,
      fieldCol: DIMENSION_FIELD_COL,
      containsDimensions: true,
      options: [
        {
          type: 'searchableMultiselectDropdown',
          name: 'branchIds',
          label: 'Branches',
          options: operationalBranchesOnly ?? [],
          required: true
        },
        ...dimensionFields
      ]
    }
  ];

  useEffect(() => {
    if (Object.keys(trialBalanceReportPageFilter ?? {}).length > 0) {
      setParams(trialBalanceReportPageFilter);
    }
  }, [trialBalanceReportPageFilter]);

  useEffect(() => {
    if (Object.keys(params).length > 0) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  return (
    <>
      <AccPageTitle
        activeMenu={TRIAL_BALANCE_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRIAL_BALANCE_TXT}
      />

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion0Open ? '0' : null}>
          <AccordionItem eventKey="0" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion0Toggle}>
              <span className="fs-5 fw-bold">Trial Balance Report Filters</span>
            </AccordionHeader>
            <AccordionBody>
              <TrialBalanceReportFilter
                sections={sections}
                setFields={setParams}
                filtering={trialBalanceReportPageFilter}
                dimensionFields={dimensionFields}
                dimensionLoading={dimensionLoading}
                resolvedDimensions={resolvedDimensions}
              />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion1Open ? '1' : null}>
          <AccordionItem eventKey="1" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion1Toggle}>
              <span className="fs-5 fw-bold">Trial Balance Report Preview</span>
            </AccordionHeader>
            <AccordionBody>
              <TrialBalanceReportPreview params={params} />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

export default TrialBalanceReport;
