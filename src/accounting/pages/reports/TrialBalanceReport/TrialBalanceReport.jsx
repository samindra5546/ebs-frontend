import React, { useState, useEffect, useRef } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import AccPageTitle from '../../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import TrialBalanceReportPreview from './TrialBalanceReportPreview';
import TrialBalanceReportFilter from './TrialBalanceReportFilter';
import useBranches from '../useBranches';
import useCompanyDimensions from '../../../components/DynamicDimensions/useCompanyDimensions';

const { REPORT_TITLE_TXT, TRIAL_BALANCE_TXT } = BREADCRUMB_TEXT.report;

const TrialBalanceReport = () => {
  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const location = useLocation();
  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const trialBalanceReportPageFilter = allFilters?.trialBalanceReportPageFilter;

  // console.log(trialBalanceReportPageFilter)

  // const { data: profitCenterList } = useGET(
  //   `${API.GetDropdownForProfitCenters}`
  // );
  // const { data: financialCenterList } = useGET(
  //   `${API.GetDropdownForFinancialSetups}`
  // );
  // const { data: businessCenterList } = useGET(
  //   `${API.GetDropdownForBusinessCenters}`
  // );

  const { data: departmentList } = useGET(
    `${API.GetDropdownForDepartmentSetup}`
  );
  const { data: airportList } = useGET(`${API.DropdownForAirport}`);
  const { data: posList } = useGET(`${API.DropdownForPOS}`);

  const { operationalBranchesOnly } = useBranches();
  const { dimensionFields } = useCompanyDimensions();

  const fields = [
    {
      id: 1,
      name: 'accType',
      title: 'Account Type Details',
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
        // {
        //   label: 'SBU',
        //   name: 'businessCenterId',
        //   type: 'searchableDropdown',
        //   options: businessCenterList?.data
        // },
        // {
        //   label: ' Service Line',
        //   name: 'profitCenterId',
        //   type: 'searchableDropdown',
        //   options: profitCenterList?.data
        // },
        // {
        //   label: 'Department',
        //   name: 'departmentSetupId',
        //   type: 'searchableDropdown',
        //   options: departmentList?.data
        // },
        // {
        //   label: 'Airport',
        //   name: 'airportId',
        //   type: 'searchableDropdown',
        //   options: airportList?.data
        // },
        // {
        //   label: 'POS',
        //   name: 'posId',
        //   type: 'searchableDropdown',
        //   options: posList?.data
        // },
        // {
        //   label: 'Financial Center',
        //   name: 'financialCenterId',
        //   type: 'searchableDropdown',
        //   options: financialCenterList?.data
        // },
        ...dimensionFields
      ]
    },
    {
      id: 4,
      name: 'dateRange',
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
      id: 5,
      name: 'general',
      title: 'General Selection',
      options: [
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
    if (trialBalanceReportPageFilter) {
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
    <div>
      <AccPageTitle
        activeMenu={TRIAL_BALANCE_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRIAL_BALANCE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">
                    Trial Balance Report Filters
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <TrialBalanceReportFilter
                    fields={fields}
                    setFields={setParams}
                    filtering={trialBalanceReportPageFilter}
                    dimensionFields={dimensionFields}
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
                  <span className="fs-5 fw-bold">
                    Trial Balance Report Preview
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <TrialBalanceReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrialBalanceReport;

