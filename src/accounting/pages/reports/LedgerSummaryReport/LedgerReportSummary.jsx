import React, { useState, useEffect } from 'react';
import useGET from '@accounting/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import LedgerSummaryReportFilter from './LedgerSummaryReportFilter';
import LedgerReportSummaryPreview from './LedgerReportSummaryPreview';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import useBranches from '../useBranches';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';

const LedgerReportSummary = () => {
  const { operationalBranchesOnly } = useBranches();
  const { dimensionFields, dimensionLoading } = useCompanyDimensions();

  const fields = [
    {
      id: 1,
      name: 'glDetails',
      title: 'GL Details',
      options: [
        {
          label: 'Account Number',
          name: 'accountNumber',
          placeholder: 'Enter Account Number',
          type: 'autocomplete',
          inputDisable: true,
          dataLabel: 'accountNo',
          dataValue: 'accountNo',
          required: true,
          onPasteAutoFill: true
        },
        {
          label: 'Account Name',
          name: 'accountName',
          type: 'text',
          disabled: true,
          placeholder: 'Select Account To Autofill'
        }
      ]
    },
    {
      id: 2,
      name: 'DateRange',
      title: 'Date Range',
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
        }
      ]
    },
    {
      id: 3,
      name: 'center',
      title: 'Other Information',
      containsDimensions: true,
      options: [
        ...dimensionFields,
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
        },
        {
          type: 'booleanRadio',
          name: 'isWithRectifyingEntries',
          label: 'Rectifying Entries',
          falseLabel: 'Without Rectifying Entries',
          trueLabel: 'With Rectifying Entries'
        }
      ]
    }
  ];

  const { REPORT_TITLE_TXT, LEDGER_SUM_TXT } = BREADCRUMB_TEXT.report;

  const {
    myFilters: glSummaryReportPageFilter,
    isDeepNavigation,
    goBack,
    resolvedDimensions
  } = useReportNavigation('glSummaryReportPageFilter');

  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [specialParams, setSpecialParams] = useState({});

  useEffect(() => {
    if (Object.keys(glSummaryReportPageFilter ?? {}).length > 0) {
      setParams(glSummaryReportPageFilter);
      if (glSummaryReportPageFilter?.isReconGL !== undefined) {
        setSpecialParams({
          isReconGL: glSummaryReportPageFilter.isReconGL,
          reconGLType: glSummaryReportPageFilter.reconGLType,
          reconGLFor: glSummaryReportPageFilter.reconGLFor,
          reconGlId: glSummaryReportPageFilter.reconGlId,
          statementType: glSummaryReportPageFilter.statementType
        });
      }
    } else {
      setParams({});
    }
  }, [glSummaryReportPageFilter]);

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
    <div>
      <AccPageTitle
        activeMenu={LEDGER_SUM_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_SUM_TXT}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion0Open ? '0' : null}>
          <AccordionItem eventKey="0" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion0Toggle}>
              <span className="fs-5 fw-bold">
                General Ledger Summary Filters
              </span>
            </AccordionHeader>
            <AccordionBody>
              <LedgerSummaryReportFilter
                fields={fields}
                setFields={setParams}
                filtering={glSummaryReportPageFilter}
                setSpecialParams={setSpecialParams}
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
              <span className="fs-5 fw-bold">
                General Ledger Summary Preview
              </span>
            </AccordionHeader>
            <AccordionBody>
              <LedgerReportSummaryPreview
                params={params}
                specialParams={specialParams}
              />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
};

export default LedgerReportSummary;
