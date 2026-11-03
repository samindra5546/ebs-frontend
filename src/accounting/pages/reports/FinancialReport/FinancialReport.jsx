import React, { useState, useEffect, useRef } from 'react';
import CreateFinancialReport from './CreateFinancialReport';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import FinancialReportPreview from './FinancialReportPreview';
import { useLocation } from 'react-router-dom';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';

// Breadcrumb text
const { REPORT_TITLE_TXT, FINANCE_TXT } = BREADCRUMB_TEXT.report;

// Both tabs render either the existing summary or the month-wise details
// report. Deliberately NOT called `reportType` - that name already means
// BS-vs-IS on this page (see _handleSubmit).
const REPORT_VIEW_OPTIONS = [
  { label: 'Summary Report', value: 'summary' },
  { label: 'Details Report', value: 'details' }
];

// Sent as the `ViewType` query param, so the values are the literal strings
// BalanceSheetMonthWiseDetails expects.
const VIEW_TYPE_OPTIONS = [
  { id: 'Monthly', name: 'Monthly' },
  { id: 'Actual', name: 'Actual' }
];

function FinancialReport() {
  const location = useLocation();
  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const financialReportPageFilter = allFilters?.financialReportPageFilter;

  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [currentForm, setCurrentForm] = useState(
    financialReportPageFilter?.reportType
  );

  const { dimensionFields, dimensionLoading } = useCompanyDimensions();

  const { userData } = useUserContext();
  const activeBranch = getActiveBranch();
  const availableBranches =
    userData?.userBranches
      ?.filter((b) => b?.branchTypeName === 'OperationalBranch')
      ?.map((b) => ({
        label: b?.branchName,
        value: b?.branchId,
        branchCurrency: b?.currencyCode
      })) ?? [];

  const branchCurrencyFields = [
    {
      type: 'searchableMultiselectDropdown',
      name: 'branchIds',
      label: 'Branches',
      options: availableBranches ?? [],
      isRequired: true
    },
    {
      type: 'radioGroup',
      name: 'currencyCode',
      label: 'Currency',
      dataLabel: 'label',
      dataValue: 'value',
      isRequired: true
    }
  ];

  const ISfields = [
    {
      id: 7,
      name: 'reportView',
      title: 'Report Type',
      options: [
        {
          type: 'radioGroup',
          name: 'reportView',
          options: REPORT_VIEW_OPTIONS
        },
        {
          // Details only - CreateFinancialReport filters this row out for the
          // summary view.
          label: 'View Type',
          name: 'viewType',
          type: 'searchableDropdown',
          options: VIEW_TYPE_OPTIONS,
          placeholder: 'Select View Type',
          isRequired: true,
          isClearable: true
        }
      ]
    },
    {
      id: 10,
      name: 'branchCurrency',
      title: 'Branch & Currency',
      options: branchCurrencyFields
    },
    {
      id: 8,
      name: 'dateRange',
      title: 'Current Year',
      options: [
        {
          label: 'From',
          name: 'currentFromDate',
          type: 'datePicker',
          placeholder: 'Select Date',
          isRequired: true
        },
        {
          label: 'To',
          name: 'currentToDate',
          type: 'datePicker',
          placeholder: 'Select Date',
          isRequired: true
        }
      ]
    },
    {
      id: 9,
      // Named distinctly (not the shared 'dateRange') so CreateFinancialReport
      // can drop this whole fieldset on the details report, which has no
      // comparative column.
      name: 'comparativeYear',
      title: 'Comparative Year',
      options: [
        {
          label: 'From',
          name: 'previousFromDate',
          type: 'datePicker',
          placeholder: 'Select Date'
        },
        {
          label: 'To',
          name: 'previousToDate',
          type: 'datePicker',
          placeholder: 'Select Date'
        }
      ]
    },
    {
      id: 4,
      name: 'Others',
      title: 'Others',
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
        }
      ]
    }
  ];

  useEffect(() => {
    if (Object.keys(params).length > 0) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  useEffect(() => {
    if (financialReportPageFilter) {
      setParams(financialReportPageFilter);
    }
  }, [financialReportPageFilter]);

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const BSfields = [
    {
      id: 1,
      name: 'reportView',
      title: 'Report Type',
      options: [
        {
          type: 'radioGroup',
          name: 'reportView',
          options: REPORT_VIEW_OPTIONS
        },
        {
          // Details only - CreateFinancialReport filters this row out for the
          // summary view. Drives the `ViewType` query param on
          // BalanceSheetMonthWiseDetails.
          label: 'View Type',
          name: 'viewType',
          type: 'searchableDropdown',
          options: VIEW_TYPE_OPTIONS,
          placeholder: 'Select View Type',
          isRequired: true,
          isClearable: true
        }
      ]
    },
    {
      id: 2,
      name: 'branchCurrency',
      title: 'Branch & Currency',
      options: branchCurrencyFields
    },
    {
      id: 3,
      name: 'dateRange',
      title: 'As On Date',
      options: [
        {
          label: 'Current Year',
          name: 'currentToDate',
          type: 'datePicker',
          isRequired: true
        },
        {
          label: 'Comparative Year',
          name: 'previousToDate',
          type: 'datePicker'
        }
      ]
    },
    {
      id: 4,
      name: 'Others',
      title: 'Others',
      containsDimensions: true,
      options: [
        {
          type: 'checkbox',
          name: 'isIgnoreZero',
          text: 'Ignore Zero Balance'
        },
        {
          type: 'checkbox',
          name: 'isWithUnposted',
          text: 'With Unposted Entries',
          summaryOnly: true
        }
      ]
    }
  ];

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
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">Financial Report Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <CreateFinancialReport
                    BSfields={BSfields}
                    ISfields={ISfields}
                    currentForm={currentForm}
                    setCurrentForm={setCurrentForm}
                    setFields={setParams}
                    filtering={financialReportPageFilter}
                    dimensionFields={dimensionFields}
                    dimensionLoading={dimensionLoading}
                  />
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
