import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import GeneralLedgerReportFilter from './GeneralLedgerReportFilter';

const LedgerReportGeneral = () => {
  const {
    report: { LEDGER_TXT, REPORT_TITLE_TXT }
  } = BREADCRUMB_TEXT;

  const [params, setParams] = useState({});
  // const [selectedAccountType, setSelectedAccountType] = useState(
  //   postingKeyTypes.GL
  // );
  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  const filteringParams = allFilters?.generalLedgerReportFilter;
  const selectedAccountType = filteringParams?.filteringAccountType;
  console.log(locationState);

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: documentTypes } = useGET(API.DOCUMENT_TYPES_DD);
  const documentTypesList =
    documentTypes?.data?.length > 0
      ? documentTypes?.data?.map((item) => ({
          label: `${item?.name}`,
          value: item?.id
        }))
      : [];

  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?withRegular=true&spglTypeId=${selectedAccountType}&purpose=1&statementType=2`,
    {},
    !!selectedAccountType
  );
  const transactionTypeList =
    spglDropDown?.data?.length > 0
      ? spglDropDown?.data?.map((item) => ({
          label: `${item?.name} (${item?.indicator})`,
          value: item?.id
        }))
      : [];

  // // ---------- GL ----------
  // const { data: allGL } = useGET(
  //   `${API.GlCode}?getAll=true`,
  //   null,
  //   selectedAccountType === postingKeyTypes.GL
  // );
  // const allGlList =
  //   allGL?.data?.length > 0
  //     ? allGL?.data?.map((item) => ({
  //         code: `(${item?.accountNo}) ${item?.accName}`,
  //         name: `${item?.accName}`,
  //         id: item?.id,
  //         number: item?.accountNo
  //       }))
  //     : [];

  // // ---------- suppliers ----------
  // const { data: allSuppliers } = useGET(
  //   `${API.SUPPLIER_DD}?hasReconGL=false&active=false`,
  //   null,
  //   selectedAccountType === postingKeyTypes.Vendor
  // );
  // const allSuppliersList =
  //   allSuppliers?.data?.length > 0
  //     ? allSuppliers?.data?.map((item) => ({
  //         code: `(${item?.code}) ${item?.name}`,
  //         name: `${item?.name}`,
  //         id: item?.id,
  //         number: item?.code
  //       }))
  //     : [];

  // // ---------- customers ----------
  // const { data: allCustomers } = useGET(
  //   API.CUSTOMER_DD,
  //   null,
  //   selectedAccountType === postingKeyTypes.Customer
  // );
  // const allCustomersList =
  //   allCustomers?.data?.length > 0
  //     ? allCustomers?.data?.map((item) => ({
  //         code: `(${item?.code}) ${item?.name}`,
  //         name: `${item?.name}`,
  //         id: item?.id,
  //         number: item?.code
  //       }))
  //     : [];

  // ---------- bank accounts ----------
  // const { data: allBankAccounts } = useGET(
  //   API.DROPDOWN_ACCOUNT,
  //   {},
  //   selectedAccountType === postingKeyTypes.Bank
  // );
  // const allBankAccountList =
  //   allBankAccounts?.data?.length > 0
  //     ? allBankAccounts?.data?.map((acc) => ({
  //         code: `${acc.code} (${acc.name})`,
  //         id: acc.id,
  //         bankAccountName: acc.name,
  //         number: acc.code
  //       }))
  //     : [];

  // const accountTypeSection = {
  //   name: 'accInfo',
  //   title: 'Account Types',
  //   showLegend: true,
  //   expand: 12,
  //   fields: [
  //     {
  //       //  label: 'Document Type',
  //       name: 'filteringAccountType',
  //       type: 'radioGroup',
  //       options: documentTypesList,
  //       required: true,
  //       // floatingLabel: true
  //       // noBottomMargin: true,
  //       // isClearable: true
  //       dataLabel: 'label',
  //       dataValue: 'value',
  //       options: [
  //         {
  //           value: postingKeyTypes.GL,
  //           label: 'GL'
  //         },
  //         {
  //           value: postingKeyTypes.Vendor,
  //           label: 'Supplier Ledger'
  //         },
  //         {
  //           value: postingKeyTypes.Customer,
  //           label: 'Customer Ledger'
  //         },
  //         {
  //           value: postingKeyTypes.Bank,
  //           label: 'Bank Ledger'
  //         }
  //       ]
  //     }
  //   ]
  // };

  // const dateRangeSection = {
  //   name: 'dateRange',
  //   title: 'Date Range & Reference',
  //   showLegend: true,
  //   fields: [
  //     {
  //       label: 'From Date',
  //       name: 'fromDate',
  //       type: 'datePicker',
  //       required: true,
  //       floatingLabel: true
  //       // noBottomMargin: true
  //     },
  //     {
  //       label: 'To Date',
  //       name: 'toDate',
  //       type: 'datePicker',
  //       required: true,
  //       floatingLabel: true
  //       // noBottomMargin: true
  //     },
  //     {
  //       label: 'Reference Number',
  //       name: 'referenceCode',
  //       type: 'text',
  //       required: false,
  //       floatingLabel: true,
  //       placeholder: 'Enter reference number'
  //       // noBottomMargin: true
  //     }
  //   ]
  // };

  // const glSection = {
  //   name: 'GlDetails',
  //   title: 'GL Details',
  //   showLegend: true,
  //   fields: [
  //     {
  //       label: 'Account Number',
  //       name: 'chartOfAccountId',
  //       type: 'searchableDropdown',
  //       options: allGlList,
  //       required: true,
  //       dataLabel: 'code',
  //       dataValue: 'id',
  //       floatingLabel: true,
  //       // noBottomMargin: true,
  //       isClearable: true
  //     },
  //     {
  //       label: 'Account Name',
  //       name: 'chartOfAccountName',
  //       type: 'text',
  //       placeholder: 'Select GL to autofill',
  //       required: true,
  //       disabled: true,
  //       floatingLabel: true
  //       // noBottomMargin: true
  //     }
  //   ]
  // };

  // const supplerSection = {
  //   name: 'supplierDetails',
  //   title: 'Supplier Details',
  //   showLegend: true,
  //   fields: [
  //     {
  //       label: 'Supplier Code',
  //       name: 'supplierId',
  //       type: 'searchableDropdown',
  //       options: allSuppliersList,
  //       required: true,
  //       dataLabel: 'code',
  //       dataValue: 'id',
  //       floatingLabel: true,
  //       // noBottomMargin: true,
  //       isClearable: true
  //     },
  //     {
  //       label: 'Supplier Name',
  //       name: 'supplierName',
  //       type: 'text',
  //       placeholder: 'Select code to autofill',
  //       required: true,
  //       disabled: true,
  //       floatingLabel: true
  //       // noBottomMargin: true
  //     }
  //   ]
  // };

  // const customerSection = {
  //   name: 'customerDetails',
  //   title: 'Customer Details',
  //   showLegend: true,
  //   fields: [
  //     {
  //       label: 'Customer Code',
  //       name: 'customerId',
  //       type: 'searchableDropdown',
  //       options: allCustomersList,
  //       required: true,
  //       dataLabel: 'code',
  //       dataValue: 'id',
  //       floatingLabel: true,
  //       // noBottomMargin: true,
  //       isClearable: true
  //     },
  //     {
  //       label: 'Customer Name',
  //       name: 'customerName',
  //       type: 'text',
  //       placeholder: 'Select code to autofill',
  //       required: true,
  //       disabled: true,
  //       floatingLabel: true
  //       // noBottomMargin: true
  //     }
  //   ]
  // };

  // const bankAccountSection = {
  //   name: 'bankAccountDetails',
  //   title: 'Bank Account Details',
  //   showLegend: true,
  //   fields: [
  //     {
  //       label: 'Account Number',
  //       name: 'bankAccountId',
  //       type: 'searchableDropdown',
  //       options: allBankAccountList,
  //       required: true,
  //       dataLabel: 'code',
  //       dataValue: 'id',
  //       floatingLabel: true,
  //       // noBottomMargin: true,
  //       isClearable: true
  //     },
  //     {
  //       label: 'Account Name',
  //       name: 'accName',
  //       type: 'text',
  //       placeholder: 'Select account to autofill',
  //       required: true,
  //       disabled: true,
  //       floatingLabel: true
  //       // noBottomMargin: true
  //     }
  //   ]
  // };

  // const getDynamicFilterSection = (accountType) => {
  //   const baseDocumentTypeField = {
  //     label: 'Document Type',
  //     name: 'documentTypeIds',
  //     type: 'searchableMultiselectDropdown',
  //     options: documentTypesList,
  //     required: true,
  //     floatingLabel: true
  //   };

  //   const glIndicatorField = {
  //     label: 'GL Indicator',
  //     name: 'indicatorIds',
  //     type: 'searchableMultiselectDropdown',
  //     options: transactionTypeList,
  //     required: true,
  //     floatingLabel: true
  //   };

  //   const documentTypeSection = {
  //     name: 'generalInfo',
  //     title: 'General Selection',
  //     showLegend: true,
  //     isAccordion: true,
  //     fields:
  //       transactionTypeList?.length > 0
  //         ? [baseDocumentTypeField, glIndicatorField]
  //         : [baseDocumentTypeField]
  //   };

  //   const commonFilters = [accountTypeSection, dateRangeSection];

  //   switch (accountType) {
  //     case postingKeyTypes.GL:
  //       return [...commonFilters, glSection];
  //     case postingKeyTypes.Vendor:
  //       return [...commonFilters, supplerSection, documentTypeSection];
  //     case postingKeyTypes.Customer:
  //       return [...commonFilters, customerSection, documentTypeSection];
  //     case postingKeyTypes.Bank:
  //       return [...commonFilters, bankAccountSection, documentTypeSection];
  //     default:
  //       return [...commonFilters];
  //   }
  // };

  // const dynamicFilterSection = getDynamicFilterSection(selectedAccountType);

  // useMemo(
  //   () =>
  //     getDynamicFilterSection(parseInt(selectedAccountType)),
  //   [selectedAccountType]
  // );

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
        indicatorIds: transactionTypeList?.filter(
          (item) => filteringParams?.indicatorIds?.includes(item?.value)
          //  item?.value === filteringParams?.indicatorIds[0]
        )
      };
      setParams(transformedFilteringParams);
      // setSelectedAccountType(transformedFilteringParams?.filteringAccountType);
    }
  }, [filteringParams, transactionTypeList?.length > 0]);

  // const documentListAvailable = documentTypesList?.length > 0;
  // const transactionListAvailable = transactionTypeList?.length > 0;

  // const shouldPassParams =
  //   (filteringParams?.filteringAccountType === postingKeyTypes.GL &&
  //     documentListAvailable) ||
  //   (filteringParams?.filteringAccountType !== postingKeyTypes.GL &&
  //     documentListAvailable &&
  //     transactionListAvailable);

  // const conditionalFilteringParams = shouldPassParams ? filteringParams : {};

  return (
    <div>
      <PageTitle
        activeMenu={LEDGER_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_TXT}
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
                  <span className="fs-5 fw-bold">{LEDGER_TXT} Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  {/* <GeneralFilters
                    sections={dynamicFilterSection}
                    setFields={setParams}
                    filteringParams={conditionalFilteringParams}
                    onFormValueChange={(val) => {
                      setSelectedAccountType(parseInt(val));
                    }}
                    resetFormKeys={['indicatorIds']}
                  /> */}
                  <GeneralLedgerReportFilter
                    setFields={setParams}
                    incomingType={selectedAccountType}
                    initialFiltering={filteringParams}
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

