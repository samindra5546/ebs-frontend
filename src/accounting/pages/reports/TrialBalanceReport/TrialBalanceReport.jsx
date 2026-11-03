import React, { useState, useEffect } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import useGET from '@accounting/hooks/use-get.hook';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import TrialBalanceReportPreview from './TrialBalanceReportPreview';
import TrialBalanceReportFilter from './TrialBalanceReportFilter';
import useBranches from '../useBranches';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';

const { REPORT_TITLE_TXT, TRIAL_BALANCE_TXT } = BREADCRUMB_TEXT.report;

const TrialBalanceReport = () => {
  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const { myFilters: trialBalanceReportPageFilter, resolvedDimensions } =
    useReportNavigation('trialBalanceReportPageFilter');

  const { operationalBranchesOnly } = useBranches();
  const { dimensionFields, dimensionLoading } = useCompanyDimensions();

  const fields = [
    {
      id: 1,
      name: 'accType',
      title: 'Account Type Details',
      colExpand: 6,
      options: [
        {
          type: 'radioGroup',
          name: 'accType',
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
        }
      ]
    },
    {
      id: 2,
      name: 'reportType',
      title: 'Report Type',
      colExpand: 6,
      options: [
        {
          type: 'radioGroup',
          name: 'reportType',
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
        }
      ]
    },
    {
      id: 3,
      name: 'others',
      title: 'Other Information',
      colExpand: 12,
      containsDimensions: true,
      options: [
        {
          type: 'checkbox',
          name: 'isIgnoreZero',
          text: 'Ignore Zero Balance'
        },
        {
          type: 'checkbox',
          name: 'isIgnoreClosingYear',
          text: 'Ignore Year Closing'
        },
        {
          type: 'checkbox',
          name: 'isWithUnposted',
          text: 'With Unposted Entries',
          summaryOnly: true
        },

        ...dimensionFields
      ]
    },
    {
      id: 4,
      name: 'general',
      title: 'General Selection',
      colExpand: 12,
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
          type: 'searchableMultiselectDropdown',
          name: 'branchIds',
          label: 'Branches',
          options: operationalBranchesOnly ?? [],
          required: true
        },
        {
          type: 'radioGroup',
          name: 'currencyCode',
          label: 'Currency',
          required: true
        }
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
                fields={fields}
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
