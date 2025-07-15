import React, { useEffect, useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import GeneralFilters from '../FilterComponents/GeneralFilters';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { useLocation, useNavigate } from 'react-router-dom';
import { isEmptyObject } from '../../../utils/commonFunc';
import { postingKeyTypes } from '../../../utils/constants';
import LedgerReportGeneralPreview from './LedgerReportGeneralPreview';

const LedgerReportGeneral = () => {
  const {
    report: { LEDGER_TXT, REPORT_TITLE_TXT }
  } = BREADCRUMB_TEXT;

  const [params, setParams] = useState({});
  const [selectedAccountType, setSelectedAccountType] = useState(null);
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const filteringParams = location.state?.filteringParams;
  const summaryPageFilter = location.state?.summaryPageFilter;
  const trialBalanceReportPageFilter =
    location.state?.trialBalanceReportPageFilter;
  const hostFilterParams = location.state?.hostFilterParams;
  const goBackRoute = location.state?.goBackRoute || null;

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
    `${API.SP_CODE_DD}?withRegular=true&spglTypeId=${postingKeyTypes.Vendor}`
  );
  const TransactionTypeDropDown = spglDropDown?.data?.map((item) => ({
    label: `${item?.name} (${item?.indicator})`,
    value: item?.id
  }));

  // ---------- GL ----------
  const { data: allGL } = useGET(
    `${API.GlCode}?getAll=true`,
    null,
    parseInt(selectedAccountType) === postingKeyTypes.GL
  );

  // ---------- suppliers ----------
  const { data: allSuppliers } = useGET(
    `${API.SUPPLIER_DD}?hasReconGL=false&active=false`,
    null,
    parseInt(selectedAccountType) === postingKeyTypes.Vendor
  );
  const allSuppliersList = allSuppliers?.data?.map((item) => ({
    code: `(${item?.code}) ${item?.name}`,
    name: `${item?.name}`,
    id: item?.id,
    number: item?.code
  }));

  // ---------- customers ----------
  const { data: allCustomers } = useGET(
    API.CUSTOMER_DD,
    null,
    parseInt(selectedAccountType) === postingKeyTypes.Customer
  );
  const allCustomersList = allCustomers?.data?.map((item) => ({
    code: `(${item?.code}) ${item?.name}`,
    name: `${item?.name}`,
    id: item?.id,
    number: item?.code
  }));

  // ---------- bank accounts ----------
  const { data: AccountDropDown } = useGET(
    API.DROPDOWN_ACCOUNT,
    {},
    parseInt(selectedAccountType) === postingKeyTypes.Bank
  );
  const BranchWiseAccountList =
    AccountDropDown?.data?.length > 0
      ? AccountDropDown?.data?.map((acc) => ({
          name: `${acc.code} (${acc.name})`,
          id: acc.id,
          bankAccountName: acc.name,
          number: acc.code
        }))
      : [];

  const filterSection = [
    {
      id: 1,
      name: 'accInfo',
      title: 'Account Types',
      showLegend: true,
      expand: 12,
      fields: [
        {
          //   label: 'Document Type',
          name: 'filteringAccountType',
          type: 'radioGroup',
          options: documentTypesList,
          required: true,
          //   floatingLabel: true
          // noBottomMargin: true,
          // isClearable: true
          dataLabel: 'label',
          dataValue: 'value',
          options: [
            {
              value: postingKeyTypes.GL,
              label: 'GL'
            },
            {
              value: postingKeyTypes.Vendor,
              label: 'Supplier Ledger'
            },
            {
              value: postingKeyTypes.Customer,
              label: 'Customer Ledger'
            },
            {
              value: postingKeyTypes.Bank,
              label: 'Bank Ledger'
            }
          ]
        }
      ]
    },
    {
      id: 2,
      name: 'generalInfo',
      title: 'General Selection',
      showLegend: true,
      fields: [
        {
          label: 'Document Type',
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
          label: 'Transaction Type',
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
      id: 3,
      name: 'accDetails',
      title: 'Account Details',
      showLegend: true,
      fields: [
        {
          label: 'Account Number/Code',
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
          label: 'Account Name',
          name: 'supplierName',
          type: 'text',
          placeholder: 'Select one to autofill',
          required: true,
          disabled: true,
          floatingLabel: true
          // noBottomMargin: true
        }
      ]
    },
    {
      id: 4,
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

  return (
    <div>
      <PageTitle
        activeMenu={LEDGER_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_TXT}
        // {...(!isEmptyObject(hostFilterParams) && {
        //   isBack: !!goBackRoute,
        //   isBackCallback: () =>
        //     navigate(goBackRoute, {
        //       state: {
        //         hostFilterParams,
        //         summaryPageFilter,
        //         trialBalanceReportPageFilter
        //       }
        //     })
        // })}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">{LEDGER_TXT} Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <GeneralFilters
                    sections={filterSection}
                    setFields={setParams}
                    filteringParams={filteringParams}
                    onFormValueChange={setSelectedAccountType}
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
                  <span className="fs-5 fw-bold">{LEDGER_TXT} Preview</span>
                </AccordionHeader>
                <AccordionBody>
                  <LedgerReportGeneralPreview params={params} />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LedgerReportGeneral;

