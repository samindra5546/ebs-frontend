import React, { useState, useEffect, useRef, useMemo } from 'react';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import LedgerSummaryReportFilter from './LedgerSummaryReportFilter';
import LedgerReportSummaryPreview from './LedgerReportSummaryPreview';
import { useLocation, useNavigate } from 'react-router-dom';
import AccPageTitle from '../../../components/common/AccPageTitle';
import useBranches from '../useBranches';

const LedgerReportSummary = () => {
  // const { data: profitCenterList } = useGET(API.GetDropdownForProfitCenters);
  // const { data: financialCenterList } = useGET(
  //   API.GetDropdownForFinancialSetups
  // );
  // const { data: businessCenterList } = useGET(
  //   API.GetDropdownForBusinessCenters
  // );

  const { data: departmentList } = useGET(API.GetDropdownForDepartmentSetup);
  const { data: airportList } = useGET(`${API.DropdownForAirport}`);
  const { data: posList } = useGET(`${API.DropdownForPOS}`);

  const { operationalBranchesOnly } = useBranches();

  const {
    data: { data: availableDimensions = [] } = {},
    isLoading: dimensionLoading
  } = useGET(API.CompanyDimensions_DD);

  const orderedDimensions = useMemo(() => {
    const map = {};

    availableDimensions.forEach((item) => {
      map[item.id] = {
        ...item,
        children: []
      };
    });

    let root = null;

    availableDimensions.forEach((item) => {
      if (!item.parentId) {
        root = map[item.id];
      } else {
        map[item.parentId]?.children?.push(map[item.id]);
      }
    });

    const result = [];

    const traverse = (node, level = 1) => {
      result.push({
        ...node,
        level
      });

      node?.children?.forEach((child) => traverse(child, level + 1));
    };

    traverse(root);

    return result;
  }, [availableDimensions]);

  const dimensionFields = useMemo(() => {
    return orderedDimensions.map((dimension, index) => {
      return {
        label: dimension?.name,
        name: `dimension_${dimension?.id}`,
        id: dimension?.id,
        parentId: dimension?.parentId,
        isDynamic: true,
        type: 'searchableDropdown'
        // required: false,
        // displayFieldNameKey: `dimension_${dimension?.id}_name`,
        // displayOrder: 100 + index
      };
    });
  }, [orderedDimensions]);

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
      options: [
        // {
        //   label: 'SBU',
        //   name: 'businessCenterId',
        //   type: 'searchableDropdown',
        //   options: businessCenterList?.data,
        //   required: false
        // },
        // {
        //   label: 'Service Line',
        //   name: 'profitCenterId',
        //   type: 'searchableDropdown',
        //   options: profitCenterList?.data,
        //   required: false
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
        //   options: financialCenterList?.data,
        //   required: false
        // }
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
        }
      ]
    }
  ];

  const { REPORT_TITLE_TXT, LEDGER_SUM_TXT } = BREADCRUMB_TEXT.report;

  const navigate = useNavigate();
  const location = useLocation();

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  const glSummaryReportPageFilter = allFilters?.glSummaryReportPageFilter;

  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [specialParams, setSpecialParams] = useState({});

  useEffect(() => {
    if (glSummaryReportPageFilter) {
      setParams(glSummaryReportPageFilter);
    } else setParams({});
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
        {...(stepCounter > 0
          ? {
              isBackCallback: () =>
                navigate(goBackRoute?.[stepCounter - 1], {
                  state: {
                    allFilters,
                    stepCounter: stepCounter - 1,
                    goBackRoute: goBackRoute?.slice(0, -1)
                  }
                })
            }
          : {})}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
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
      </div>
    </div>
  );
};

export default LedgerReportSummary;
