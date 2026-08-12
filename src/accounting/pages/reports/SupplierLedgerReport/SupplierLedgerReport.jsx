import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { postingKeyTypes } from '@accounting/utils/constants';
import GeneralFilters from '@accounting/pages/reports/FilterComponents/GeneralFilters';
import SupplierLedgerReportPreview from './SupplierLedgerReportPreview';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useReportNavigation from '@accounting/hooks/useReportNavigation';

const {
  report: { SUP_LEDGER_TXT, SUP_LEDGER_FILTER_TXT, SUP_LEDGER_PREVIEW_TXT },
  accPayable: { TITLE_TEXT }
} = BREADCRUMB_TEXT;

const SupplierLedgerReport = () => {
  const [params, setParams] = useState({});
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const {
    myFilters: filteringParams,
    isDeepNavigation,
    goBack
  } = useReportNavigation('supplierLedgerFilter');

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
    `${API.SP_CODE_DD}?withRegular=true&spglTypeId=${postingKeyTypes.Vendor}&purpose=1&statementType=2`
  );
  const TransactionTypeDropDown = spglDropDown?.data?.map((item) => ({
    label: `${item?.name} (${item?.indicator})`,
    value: item?.id
  }));

  const { data: allSuppliers } = useGET(
    `${API.SUPPLIER_DD}?hasReconGL=false&active=false`
  );
  const allSuppliersList = allSuppliers?.data?.map((item) => ({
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
          // isClearable: true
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
      ]
    },
    {
      id: 2,
      name: 'supplierDetails',
      title: 'Supplier Details',
      showLegend: true,
      fields: [
        {
          label: 'Supplier Code',
          name: 'supplierId',
          type: 'searchableDropdown',
          options: allSuppliersList,
          required: true,
          dataLabel: 'code',
          dataValue: 'id',
          floatingLabel: true,
          // noBottomMargin: true,
          isClearable: true
        },
        {
          label: 'Supplier Name',
          name: 'supplierName',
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
          //  item?.value === filteringParams?.indicatorIds[0]
        )
      };
      setParams(transformedFilteringParams);
    }
  }, [filteringParams]);

  const areDropdownOptionsReady =
    documentTypesList?.length > 0 &&
    TransactionTypeDropDown?.length > 0 &&
    allSuppliersList?.length > 0;

  return (
    <div>
      <AccPageTitle
        activeMenu={SUP_LEDGER_TXT}
        motherMenu={TITLE_TEXT}
        pageContent={SUP_LEDGER_TXT}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{SUP_LEDGER_FILTER_TXT}</span>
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
                  <span className="fs-5 fw-bold">{SUP_LEDGER_PREVIEW_TXT}</span>
                </AccordionHeader>
                <AccordionBody>
                  <SupplierLedgerReportPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupplierLedgerReport;
