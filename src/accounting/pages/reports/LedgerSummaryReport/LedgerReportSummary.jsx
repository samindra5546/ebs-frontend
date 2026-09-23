// --- third-party packages ---
import { useEffect, useState } from 'react';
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
import useBranches from '../useBranches';
import LedgerReportSummaryPreview from './LedgerReportSummaryPreview';
import LedgerSummaryReportFilter from './LedgerSummaryReportFilter';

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
          // Branch-scoped GL list - LedgerSummaryReportFilter loads the options
          // from GetByGLCode?branchIds=<selected branches>, so the account set
          // follows the Branches multiselect.
          //
          // Number and name are ONE field now (matching General Ledger Report's
          // "Account Number & Name"): the option label carries branch, number
          // and name together, so the separate read-only Account Name input it
          // used to autofill has no reason to exist. `accountName` is still
          // written to form state by getSelectedValueParentGlName - the yup
          // schema requires it and the preview's title/PDF/Excel all read it -
          // it just has no input of its own any more.
          label: 'Account Number & Name',
          name: 'accountNumber',
          placeholder: 'Select Account Number & Name',
          type: 'searchableDropdown',
          required: true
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
