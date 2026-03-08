import React, { useState, useEffect, useRef } from 'react';
import CreateFinancialReport from './CreateFinancialReport';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import FinancialReportPreview from './FinancialReportPreview';
import { useLocation } from 'react-router-dom';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { useUserContext } from '../../../../context/UserProvider';
import { getActiveBranch } from '../../../../utilities/localStorage';
import AccPageTitle from '../../../components/common/AccPageTitle';

// Breadcrumb text
const { REPORT_TITLE_TXT, FINANCE_TXT } = BREADCRUMB_TEXT.report;

function FinancialReport() {
  const location = useLocation();
  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const financialReportPageFilter = allFilters?.financialReportPageFilter;
  // console.log(financialReportPageFilter)

  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [currentForm, setCurrentForm] = useState(
    financialReportPageFilter?.reportType
  );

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
      // options: [
      //   {
      //     value: activeBranch?.currencyCode,
      //     label: `${activeBranch?.currencyCode}`
      //   },
      //   { value: 'bdt', label: 'BDT' },
      //   { value: 'usd', label: 'USD' }
      // ],
      isRequired: true
    }
  ];

  const ISfields = [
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
      name: 'dateRange',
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
      options: [
        ...branchCurrencyFields,

        // {
        //   label: 'SBU',
        //   name: 'businessCenterId',
        //   type: 'searchableDropdown',
        //   options: businessCenterList?.data
        // },
        // {
        //   label: 'Service Line',
        //   name: 'profitCenterId',
        //   type: 'searchableDropdown',
        //   options: profitCenterList?.data
        // },
        {
          label: 'Department',
          name: 'departmentSetupId',
          type: 'searchableDropdown',
          options: departmentList?.data
        },
        // {
        //   label: 'Financial Center',
        //   name: 'financialCenterId',
        //   type: 'searchableDropdown',
        //   options: financialCenterList?.data
        // }
        {
          label: 'Airport',
          name: 'airportId',
          type: 'searchableDropdown',
          options: airportList?.data
        },
        {
          label: 'POS',
          name: 'posId',
          type: 'searchableDropdown',
          options: posList?.data
        },
        {
          type: 'checkbox',
          name: 'isIgnoreZero',
          text: 'Ignore Zero Balance'
        },
        {
          type: 'checkbox',
          name: 'isIgnoreClosingYear',
          text: 'Ignore Year Closing'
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
      // setCurrentForm(financialReportPageFilter?.reportType);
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
      name: 'Others',
      title: 'Others',
      options: [
        ...branchCurrencyFields,
        {
          type: 'checkbox',
          name: 'isIgnoreZero',
          text: 'Ignore Zero Balance'
        }
      ]
    },
    {
      id: 2,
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

