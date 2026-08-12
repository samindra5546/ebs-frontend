import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { postingKeyTypes } from '@accounting/utils/constants';
import GeneralFilters from '@accounting/pages/reports/FilterComponents/GeneralFilters';
import CustomerLedgerReportPreview from './CustomerLedgerReportPreview';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import useReportNavigation from '@accounting/hooks/useReportNavigation';

const {
  report: { CUST_LEDGER_TXT, CUST_LEDGER_FILTER_TXT, CUST_LEDGER_PREVIEW_TXT },
  accReceivable: { TITLE_TEXT }
} = BREADCRUMB_TEXT;

const CustomerLedgerReport = () => {
  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const {
    myFilters: filteringParams,
    isDeepNavigation,
    goBack
  } = useReportNavigation('customerLedgerFilter');

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: documentTypes } = useGET(API.DOCUMENT_TYPES_DD);
  const documentTypesList = documentTypes?.data?.map((item) => ({
    label: `${item?.name}`,
    value: item?.id
  }));

  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?withRegular=true&spglTypeId=${postingKeyTypes.Customer}&purpose=1&statementType=2`
  );
  const TransactionTypeDropDown = spglDropDown?.data?.map((item) => ({
    label: `${item?.name} (${item?.indicator})`,
    value: item?.id
  }));

  const { data: allCustomers } = useGET(API.CUSTOMER_DD);
  const allCustomersList = allCustomers?.data?.map((item) => ({
    code: `(${item?.code}) ${item?.name}`,
    name: `${item?.name}`,
    id: item?.id,
    number: item?.code
  }));

  const filterSection = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Selection',
      showLegend: true,
      fields: [
        {
          label: 'Voucher Type',
          name: 'documentTypeIds',
          type: 'searchableMultiselectDropdown',
          options: documentTypesList,
          required: true,
          floatingLabel: true
          // dataLabel: 'name',
          // dataValue: 'id',
          // noBottomMargin: true,
          // isClearable: true,
        },
        {
          label: 'GL Indicator',
          name: 'indicatorIds',
          type: 'searchableMultiselectDropdown',
          options: TransactionTypeDropDown,
          required: true,
          floatingLabel: true
          // placeholder: 'All',
          // dataLabel: 'name',
          // dataValue: 'id',
        }
        // {
        //   type: 'checkbox',
        //   name: 'isSPGL',
        //   text: 'With SPGL',
        //   noBottomMargin: true
        // }
      ]
    },
    {
      id: 2,
      name: 'customerDetails',
      title: 'Customer Details',
      showLegend: true,
      fields: [
        {
          label: 'Customer Code',
          name: 'customerId',
          type: 'searchableDropdown',
          options: allCustomersList,
          required: true,
          dataLabel: 'code',
          dataValue: 'id',
          floatingLabel: true,
          // noBottomMargin: true,
          isClearable: true
        },
        {
          label: 'Customer Name',
          name: 'customerName',
          type: 'text',
          placeholder: 'Select code to autofill',
          required: true,
          disabled: true,
          floatingLabel: true
          // noBottomMargin: true
        }
      ]
    },
    {
      id: 3,
      name: 'dateRange',
      title: 'Date Range',
      showLegend: true,
      fields: [
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        }
      ]
    }
  ];

  useEffect(() => {
    if (!isEmptyObject(params)) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [params]);

  useEffect(() => {
    if (!isEmptyObject(filteringParams)) {
      const transformedFilteringParams = {
        ...filteringParams,
        documentTypeIds: documentTypesList,
        indicatorIds: TransactionTypeDropDown?.filter(
          (item) => filteringParams?.indicatorIds?.includes(item?.value)
          // item?.value === filteringParams?.indicatorIds[0]
        )
      };
      setParams(transformedFilteringParams);
    }
  }, [filteringParams]);

  const areDropdownOptionsReady =
    documentTypesList?.length > 0 &&
    TransactionTypeDropDown?.length > 0 &&
    allCustomersList?.length > 0;

  return (
    <div>
      <AccPageTitle
        activeMenu={CUST_LEDGER_TXT}
        motherMenu={TITLE_TEXT}
        pageContent={CUST_LEDGER_TXT}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{CUST_LEDGER_FILTER_TXT}</span>
                </AccordionHeader>
                <AccordionBody>
                  <GeneralFilters
                    sections={filterSection}
                    setFields={setParams}
                    filteringParams={
                      areDropdownOptionsReady ? filteringParams : {}
                    }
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
                    {CUST_LEDGER_PREVIEW_TXT}
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <CustomerLedgerReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerLedgerReport;
