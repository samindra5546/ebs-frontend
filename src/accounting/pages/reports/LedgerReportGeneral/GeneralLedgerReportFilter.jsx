import React, { useState, useMemo } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { postingKeyTypes } from '../../../utils/constants';
import Forms from './Forms';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { isEmptyObject } from '../../../utils/commonFunc';

const GeneralLedgerReportFilter = ({
  setFields = () => null,
  incomingType = null,
  initialFiltering = {}
}) => {
  const [currentType, setCurrentType] = useState(
    incomingType ?? postingKeyTypes?.GL
  );

  // ---------- Document Types ----------
  const { data: documentTypes } = useGET(
    `${API.DOCUMENT_TYPES_DD}`,
    // `${API.DOCUMENT_TYPES_DD}?typeId=${currentType}`,
    null,
    parseInt(currentType) > 0
  );
  const documentTypesList =
    documentTypes?.data?.length > 0
      ? documentTypes?.data?.map((item) => ({
          label: `${item?.name}`,
          value: item?.id
        }))
      : [];

  // ---------- Indicators ----------
  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?reconGlFor=${currentType}`,
    {},
    currentType >= 1 && currentType <= 3
  );
  const transactionTypeList =
    spglDropDown?.data?.length > 0
      ? spglDropDown?.data?.map((item) => ({
          label: `${item?.name} (${item?.code})`,
          value: item?.id
        }))
      : [];

  // ---------- GL ----------
  const { data: allGL } = useGET(
    `${API.GlCode}?getAll=true`,
    null,
    currentType === postingKeyTypes.GL
  );
  const allGlList =
    allGL?.data?.length > 0
      ? allGL?.data?.map((item) => ({
          code: `(${item?.accountNo}) ${item?.accName}`,
          name: `${item?.accName}`,
          id: item?.id,
          number: item?.accountNo
        }))
      : [];

  // ---------- suppliers ----------
  const { data: allSuppliers } = useGET(
    `${API.SUPPLIER_DD}?hasReconGL=false&active=false`,
    null,
    currentType === postingKeyTypes.Vendor
  );
  const allSuppliersList =
    allSuppliers?.data?.length > 0
      ? allSuppliers?.data?.map((item) => ({
          code: `(${item?.code}) ${item?.name}`,
          name: `${item?.name}`,
          id: item?.id,
          number: item?.code
        }))
      : [];

  // ---------- customers ----------
  const { data: allCustomers } = useGET(
    API.CUSTOMER_DD,
    null,
    currentType === postingKeyTypes.Customer
  );
  const allCustomersList =
    allCustomers?.data?.length > 0
      ? allCustomers?.data?.map((item) => ({
          code: `(${item?.code}) ${item?.name}`,
          name: `${item?.name}`,
          id: item?.id,
          number: item?.code
        }))
      : [];

  // ---------- bank accounts ----------
  const { data: allBankAccounts } = useGET(
    API.DROPDOWN_ACCOUNT,
    {},
    currentType === postingKeyTypes.Bank
  );
  const allBankAccountList =
    allBankAccounts?.data?.length > 0
      ? allBankAccounts?.data?.map((acc) => ({
          code: `${acc.code} (${acc.name})`,
          id: acc.id,
          bankAccountName: acc.name,
          number: acc.code
        }))
      : [];

  const baseModel = useMemo(
    () => ({
      pageNumber: 1,
      pageSize: 20,
      documentTypeIds:
        initialFiltering?.documentTypeIds?.length > 0
          ? documentTypesList?.filter((item) =>
              initialFiltering?.documentTypeIds?.includes(item?.value)
            )
          : documentTypesList,
      reconGlIds:
        initialFiltering?.reconGlIds?.length > 0
          ? transactionTypeList?.filter((item) =>
              initialFiltering?.reconGlIds?.includes(item?.value)
            )
          : [],
      fromDate: initialFiltering?.fromDate ?? '',
      toDate: initialFiltering?.toDate ?? '',
      incomingType,
      profitCenterId: parseInt(initialFiltering?.profitCenterId) ?? null,
      financialCenterId: parseInt(initialFiltering?.financialCenterId) ?? null,
      businessCenterId: parseInt(initialFiltering?.businessCenterId) ?? null,
      departmentSetupId: parseInt(initialFiltering?.departmentSetupId) ?? null
    }),
    [documentTypesList, transactionTypeList, initialFiltering, incomingType]
  );

  const { data: { data: accountTypeList = [] } = {} } = useGET(
    `${API.RECON_GL_FOR_DD}`
  );

  const accountTypeMap = new Map([
    [
      postingKeyTypes?.Bank,
      {
        tabTitle: 'Bank Ledger',
        reqModel: {
          ...baseModel,
          bankAccountId: initialFiltering?.bankAccountId ?? null,
          accName: initialFiltering?.accName ?? null
        }
      }
    ],
    [
      postingKeyTypes?.Customer,
      {
        tabTitle: 'Customer Ledger',
        reqModel: {
          ...baseModel,
          customerId: initialFiltering?.customerId ?? null,
          customerName: initialFiltering?.customerName ?? null
        }
      }
    ],
    [
      postingKeyTypes?.GL,
      {
        tabTitle: 'General Ledger',
        reqModel: {
          ...baseModel,
          chartOfAccountId: initialFiltering?.chartOfAccountId ?? null,
          chartOfAccountName: initialFiltering?.chartOfAccountName ?? null,
          dateFilter: initialFiltering?.dateFilter ?? '',
          voucherCategoryId: initialFiltering?.voucherCategoryId ?? null,
          referenceCode: initialFiltering?.referenceCode ?? null
        }
      }
    ],
    [
      postingKeyTypes?.Vendor,
      {
        tabTitle: 'Supplier Ledger',
        reqModel: {
          ...baseModel,
          supplierId: initialFiltering?.supplierId ?? null,
          supplierName: initialFiltering?.supplierName ?? null
        }
      }
    ]
  ]);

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

  const dateRangeSection = {
    name: 'dateRange',
    title: 'Date Range & Reference',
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
      },
      {
        label: 'Reference Number',
        name: 'referenceCode',
        type: 'text',
        required: false,
        floatingLabel: true,
        placeholder: 'Enter reference number'
        // noBottomMargin: true
      },
      {
        label: 'Narration',
        name: 'narration',
        type: 'text',
        required: false,
        floatingLabel: true,
        placeholder: 'Enter remarks'
        // noBottomMargin: true
      }
    ]
  };

  const documentTypeSection = useMemo(() => {
    const fields = [
      {
        label: 'Document Type',
        name: 'documentTypeIds',
        type: 'searchableMultiselectDropdown',
        options: documentTypesList,
        required: true,
        floatingLabel: true
      }
    ];

    if (currentType === postingKeyTypes.GL) {
      fields.push(
        {
          label: 'Account Type',
          name: 'accountType',
          type: 'searchableDropdown',
          options: accountTypeList,
          dataValue: 'code',
          dataLabel: 'name',
          // required: true,
          floatingLabel: true,
          isClearable: true
        },
        {
          label: 'Opposite GL / Sub GL',
          name: 'oppositeAccountIds',
          type: 'searchableMultiselectDropdown',
          // options: oppositeAccountOptions,
          // required: true,
          floatingLabel: true,
          isClearable: true
        }
      );
    }

    return {
      name: 'generalInfo',
      title: 'General Selection',
      showLegend: true,
      isAccordion: false,
      fields
    };
  }, [documentTypesList, accountTypeList, currentType]);

  const glSection = {
    name: 'GlDetails',
    title: 'GL Details',
    showLegend: true,
    fields: [
      {
        label: 'Account Number & Name',
        name: 'chartOfAccountId',
        type: 'searchableDropdown',
        options: allGlList,
        required: true,
        dataLabel: 'code',
        dataValue: 'id',
        floatingLabel: true,
        // noBottomMargin: true,
        isClearable: true
      },
      // {
      //   label: 'Account Name',
      //   name: 'chartOfAccountName',
      //   type: 'text',
      //   placeholder: 'Select GL to autofill',
      //   required: true,
      //   floatingLabel: true
      //   // noBottomMargin: true
      // }
      ...documentTypeSection.fields
    ]
  };

  const supplerSection = {
    name: 'supplierDetails',
    title: 'Supplier Details',
    showLegend: true,
    fields: [
      {
        label: 'Supplier Code & Name',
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
      // {
      //   label: 'Supplier Name',
      //   name: 'supplierName',
      //   type: 'text',
      //   placeholder: 'Select code to autofill',
      //   required: true,
      //   floatingLabel: true
      //   // noBottomMargin: true
      // },
      {
        label: 'Recon GL',
        name: 'reconGlIds',
        type: 'searchableMultiselectDropdown',
        options: transactionTypeList,
        required: true,
        floatingLabel: true
        // placeholder: 'All',
        // dataLabel: 'name',
        // dataValue: 'id',
      },
      ...documentTypeSection.fields
    ]
  };

  const customerSection = {
    name: 'customerDetails',
    title: 'Customer Details',
    showLegend: true,
    fields: [
      {
        label: 'Customer Code & Name',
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
      // {
      //   label: 'Customer Name',
      //   name: 'customerName',
      //   type: 'text',
      //   placeholder: 'Select code to autofill',
      //   required: true,
      //   floatingLabel: true
      //   // noBottomMargin: true
      // },
      {
        label: 'Recon GL',
        name: 'reconGlIds',
        type: 'searchableMultiselectDropdown',
        options: transactionTypeList,
        required: true,
        floatingLabel: true
        // placeholder: 'All',
        // dataLabel: 'name',
        // dataValue: 'id',
      },
      ...documentTypeSection.fields
    ]
  };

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
  //       floatingLabel: true
  //       // noBottomMargin: true
  //     },
  //     {
  //       label: 'Recon GL',
  //       name: 'reconGlIds',
  //       type: 'searchableMultiselectDropdown',
  //       options: transactionTypeList,
  //       required: true,
  //       floatingLabel: true
  //       // placeholder: 'All',
  //       // dataLabel: 'name',
  //       // dataValue: 'id',
  //     }
  //   ]
  // };

  const otherInformationSection = {
    name: 'otherInformation',
    title: 'Other Information',
    showLegend: true,
    fields: [
      // {
      //   label: 'SBU',
      //   name: 'businessCenterId',
      //   type: 'searchableDropdown',
      //   options: businessCenterList?.data,
      //   required: false,
      //   floatingLabel: true,
      //   isClearable: true
      // },
      // {
      //   label: 'Service Line',
      //   name: 'profitCenterId',
      //   type: 'searchableDropdown',
      //   options: profitCenterList?.data,
      //   required: false,
      //   floatingLabel: true,
      //   isClearable: true
      // },
      {
        label: 'Department',
        name: 'departmentSetupId',
        type: 'searchableDropdown',
        options: departmentList?.data,
        required: false,
        floatingLabel: true,
        isClearable: true
      },
      {
        label: 'Airport',
        name: 'airportId',
        type: 'searchableDropdown',
        options: airportList?.data,
        required: false,
        floatingLabel: true,
        isClearable: true
      },
      {
        label: 'POS',
        name: 'posId',
        type: 'searchableDropdown',
        options: posList?.data,
        required: false,
        floatingLabel: true,
        isClearable: true
      }
      // {
      //   label: 'Financial Center',
      //   name: 'financialCenterId',
      //   type: 'searchableDropdown',
      //   options: financialCenterList?.data,
      //   required: false,
      //   floatingLabel: true,
      //   isClearable: true
      // }
    ]
  };

  const documentListAvailable = documentTypesList?.length > 0;
  const transactionListAvailable = transactionTypeList?.length > 0;
  const canRender = documentListAvailable && transactionListAvailable;

  return (
    <div className="mt-3">
      <Tabs
        activeKey={currentType}
        style={{ fontSize: '15px', padding: '0' }}
        className="mb-3"
        onSelect={(selectedTab) => {
          if (!isEmptyObject(initialFiltering)) return;
          setCurrentType(parseInt(selectedTab));
        }}>
        <Tab
          eventKey={postingKeyTypes?.GL}
          title={accountTypeMap?.get(postingKeyTypes?.GL)?.tabTitle}>
          <Forms
            key={currentType + '-' + documentTypesList.length}
            sections={[dateRangeSection, glSection, otherInformationSection]}
            setFields={setFields}
            currentType={currentType}
            accountTypeList={accountTypeList}
            initialFormValue={
              accountTypeMap?.get(postingKeyTypes?.GL)?.reqModel
            }
          />
        </Tab>
        <Tab
          eventKey={postingKeyTypes?.Vendor}
          title={accountTypeMap?.get(postingKeyTypes?.Vendor)?.tabTitle}>
          <Forms
            key={currentType + '-' + documentTypesList.length}
            sections={[
              dateRangeSection,
              supplerSection,
              ...(canRender ? [otherInformationSection] : [])
            ]}
            setFields={setFields}
            currentType={currentType}
            initialFormValue={
              canRender
                ? accountTypeMap?.get(postingKeyTypes?.Vendor)?.reqModel
                : {}
            }
          />
        </Tab>
        <Tab
          eventKey={postingKeyTypes?.Customer}
          title={accountTypeMap?.get(postingKeyTypes?.Customer)?.tabTitle}>
          <Forms
            key={currentType + '-' + documentTypesList.length}
            sections={[
              dateRangeSection,
              customerSection,
              ...(canRender ? [otherInformationSection] : [])
            ]}
            setFields={setFields}
            currentType={currentType}
            initialFormValue={
              canRender
                ? accountTypeMap?.get(postingKeyTypes?.Customer)?.reqModel
                : {}
            }
          />
        </Tab>
        {/* <Tab
          eventKey={postingKeyTypes?.Bank}
          title={accountTypeMap?.get(postingKeyTypes?.Bank)?.tabTitle}>
          <Forms
            sections={[
              dateRangeSection,
              bankAccountSection,
              ...(canRender ? [documentTypeSection] : [])
            ]}
            setFields={setFields}
            currentType={currentType}
            initialFormValue={
              canRender
                ? accountTypeMap?.get(postingKeyTypes?.Bank)?.reqModel
                : {}
            }
          />
        </Tab> */}
      </Tabs>
    </div>
  );
};

export default GeneralLedgerReportFilter;

