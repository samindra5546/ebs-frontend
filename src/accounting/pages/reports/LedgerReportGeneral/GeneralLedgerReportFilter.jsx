// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useGET from '@accounting/hooks/use-get.hook';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { postingKeyTypes } from '@accounting/utils/constants';

// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import { getPreselectedBranchArrOptions } from '../transactionHelper';
import useBranches from '../useBranches';
import Forms from './Forms';

const GeneralLedgerReportFilter = ({
  setFields = () => null,
  incomingType = null,
  initialFiltering = {}
}) => {
  const [currentType, setCurrentType] = useState(
    incomingType ?? postingKeyTypes?.GL
  );

  const { operationalBranchesOnly, isActiveBranchConsolidated } = useBranches();
  const { dimensionFields, dimensionLoading } = useCompanyDimensions();

  // ---------- Voucher Types ----------
  const { data: documentTypes } = useGET(
    `${API.DOCUMENT_TYPES_DD}`,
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

  // ---------- Recon GLs ----------
  const activeBranch = getActiveBranch();

  const { data: reconGlDropDown } = useGET(
    `${API.SP_CODE_DD}?reconGlFor=${currentType}&branchIds=${activeBranch?.branchId}`,
    {},
    (currentType >= 1 && currentType <= 3) ||
      currentType === postingKeyTypes.Employee ||
      currentType === postingKeyTypes.Feeder
  );
  const reconGLList =
    reconGlDropDown?.data?.length > 0
      ? reconGlDropDown?.data?.map((item) => ({
          label: `${item?.name} (${item?.code})`,
          value: item?.id
        }))
      : [];

  // ---------- GL ----------
  // The General Ledger tab's account list is branch-scoped, so it is fetched in
  // Forms.jsx instead - the Branches multiselect it depends on lives in that
  // form, and there is no `watch` up here to follow it with. Forms.jsx injects
  // both the options and the loading state onto the `chartOfAccountId` field.

  // ---------- suppliers ----------
  const { data: allSuppliers, isLoading: suppliersLoading } = useGET(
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
  const { data: allCustomers, isLoading: customerLoading } = useGET(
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

  // ---------- employees ----------
  const { data: allEmployees, isLoading: employeeLoading } = useGET(
    `${API.EMPLOYEE_DD}`,
    null,
    currentType === postingKeyTypes.Employee
  );
  const allEmployeesList =
    allEmployees?.data?.length > 0
      ? allEmployees?.data?.map((item) => ({
          code: `(${item?.code}) ${item?.name}`,
          name: `${item?.name}`,
          id: item?.id,
          number: item?.code
        }))
      : [];

  // ---------- feeders ----------
  const { data: allFeeders, isLoading: feederLoading } = useGET(
    `${API.FEEDER_DD}`,
    null,
    currentType === postingKeyTypes.Feeder
  );
  const allFeedersList =
    allFeeders?.data?.length > 0
      ? allFeeders?.data?.map((item) => ({
          code: `(${item?.code}) ${item?.name}`,
          name: `${item?.name}`,
          id: item?.id,
          number: item?.code
        }))
      : [];

  // Branch carry-forward from another report (e.g. the Ledger Summary's
  // "Ledger" action). It arrives as the comma-separated string that report
  // submitted, and is matched back against this user's operational branches.
  //
  // The fallback matters: getPreselectedBranchArrOptions only ever matches
  // against OPERATIONAL branches, while the sending report's single-branch
  // default is built straight from the active branch - so an active branch of
  // type HeadOffice or VirtualBranch round-trips to an empty array. That used
  // to cost only a required-branch validation error; now that the account list
  // is branch-scoped it would also leave Account Number & Name with no options
  // and no way to fix it, since the Branches field is hidden off consolidated.
  // Falling back to this report's own default keeps it usable.
  //
  // On a fresh (non-deep) visit this value is irrelevant - Forms.jsx's init
  // effect takes its else branch and resets branchIds to the same default.
  const incomingBranchIds = useMemo(() => {
    const preselected = getPreselectedBranchArrOptions(
      initialFiltering?.branchIds,
      operationalBranchesOnly
    );

    if (preselected?.length > 0) return preselected;

    return isActiveBranchConsolidated
      ? operationalBranchesOnly
      : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }];
  }, [
    initialFiltering?.branchIds,
    operationalBranchesOnly,
    isActiveBranchConsolidated,
    activeBranch?.branchId,
    activeBranch?.branchName
  ]);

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
          ? reconGLList?.filter((item) =>
              initialFiltering?.reconGlIds?.includes(item?.value)
            )
          : [],
      fromDate: initialFiltering?.fromDate ?? '',
      toDate: initialFiltering?.toDate ?? '',
      incomingType,

      currencyCode: initialFiltering?.currencyCode ?? 'bdt',
      branchIds: incomingBranchIds,
      dimensionItem: initialFiltering?.dimensionItem ?? null,
      // Must be listed explicitly: `reqModel` is built from this object, and
      // anything absent here reaches Forms.jsx as undefined, where its
      // `?? false` silently forces the checkbox off regardless of what the
      // incoming navigation state carried. Same trap as `dimensionItem` above.
      isWithRectifyingEntries:
        initialFiltering?.isWithRectifyingEntries ?? false,
      isWithUnposted: initialFiltering?.isWithUnposted ?? false
    }),
    [
      documentTypesList,
      reconGLList,
      initialFiltering,
      incomingType,
      incomingBranchIds
    ]
  );

  const {
    data: { data: accountTypeList = [] } = {},
    isLoading: accTypeLoading
  } = useGET(`${API.RECON_GL_FOR_DD}`);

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
    ],
    [
      postingKeyTypes?.Employee,
      {
        tabTitle: 'Employee Ledger',
        reqModel: {
          ...baseModel,
          employeeId: initialFiltering?.employeeId ?? null,
          employeeName: initialFiltering?.employeeName ?? null
        }
      }
    ],
    [
      postingKeyTypes?.Feeder,
      {
        tabTitle: 'Feeder Ledger',
        reqModel: {
          ...baseModel,
          feederId: initialFiltering?.feederId ?? null,
          feederName: initialFiltering?.feederName ?? null
        }
      }
    ]
  ]);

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
        label: 'Particular',
        name: 'narration',
        type: 'text',
        required: false,
        floatingLabel: true,
        placeholder: 'Enter Particular'
        // noBottomMargin: true
      }
    ]
  };

  const documentTypeSection = useMemo(() => {
    const fields = [
      {
        label: 'Voucher Type',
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
          floatingLabel: true,
          isLoading: accTypeLoading
        },
        {
          label: 'Opposite GL / Sub GL',
          name: 'oppositeAccountIds',
          type: 'searchableMultiselectDropdown',
          floatingLabel: true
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

  const multiBranchAndCurrency = [
    {
      label: 'Branches',
      name: 'branchIds',
      type: 'searchableMultiselectDropdown',
      options: operationalBranchesOnly ?? [],
      required: true,
      floatingLabel: true
    },
    {
      label: 'Currency',
      name: 'currencyCode',
      type: 'radioGroup',
      dataLabel: 'label',
      dataValue: 'value',
      required: true,
      floatingLabel: true
    }
  ];

  const glSection = {
    name: 'GlDetails',
    title: 'Branch Currency GL Details',
    showLegend: true,
    fields: [
      ...multiBranchAndCurrency,
      {
        // `options` / `isLoading` are supplied by Forms.jsx - see the GL note
        // above.
        label: 'Account Number & Name',
        name: 'chartOfAccountId',
        type: 'searchableDropdown',
        required: true,
        dataLabel: 'code',
        dataValue: 'id',
        floatingLabel: true
      },
      ...documentTypeSection.fields
    ]
  };

  const supplerSection = {
    name: 'supplierDetails',
    title: 'Branch Currency Supplier Details',
    showLegend: true,
    fields: [
      ...multiBranchAndCurrency,
      {
        label: 'Supplier Code & Name',
        name: 'supplierId',
        type: 'searchableDropdown',
        options: allSuppliersList,
        required: true,
        dataLabel: 'code',
        dataValue: 'id',
        floatingLabel: true,
        isLoading: suppliersLoading
      },
      {
        label: 'Recon GL',
        name: 'reconGlIds',
        type: 'searchableMultiselectDropdown',
        options: reconGLList,
        required: true,
        floatingLabel: true
      },
      ...documentTypeSection.fields
    ]
  };

  const customerSection = {
    name: 'customerDetails',
    title: 'Branch Currency Customer Details',
    showLegend: true,
    fields: [
      ...multiBranchAndCurrency,
      {
        label: 'Customer Code & Name',
        name: 'customerId',
        type: 'searchableDropdown',
        options: allCustomersList,
        required: true,
        dataLabel: 'code',
        dataValue: 'id',
        floatingLabel: true,
        isLoading: customerLoading
      },
      {
        label: 'Recon GL',
        name: 'reconGlIds',
        type: 'searchableMultiselectDropdown',
        options: reconGLList,
        required: true,
        floatingLabel: true
      },
      ...documentTypeSection.fields
    ]
  };

  const employeeSection = {
    name: 'employeeDetails',
    title: 'Branch Currency Employee Details',
    showLegend: true,
    fields: [
      ...multiBranchAndCurrency,
      {
        label: 'Employee Code & Name',
        name: 'employeeId',
        type: 'searchableDropdown',
        options: allEmployeesList,
        required: true,
        dataLabel: 'code',
        dataValue: 'id',
        floatingLabel: true,
        isLoading: employeeLoading
      },
      {
        label: 'Recon GL',
        name: 'reconGlIds',
        type: 'searchableMultiselectDropdown',
        options: reconGLList,
        required: true,
        floatingLabel: true
      },
      ...documentTypeSection.fields
    ]
  };

  const feederSection = {
    name: 'feederDetails',
    title: 'Branch Currency Feeder Details',
    showLegend: true,
    fields: [
      ...multiBranchAndCurrency,
      {
        label: 'Feeder Code & Name',
        name: 'feederId',
        type: 'searchableDropdown',
        options: allFeedersList,
        required: true,
        dataLabel: 'code',
        dataValue: 'id',
        floatingLabel: true,
        isLoading: feederLoading
      },
      {
        label: 'Recon GL',
        name: 'reconGlIds',
        type: 'searchableMultiselectDropdown',
        options: reconGLList,
        required: true,
        floatingLabel: true
      },
      ...documentTypeSection.fields
    ]
  };

  const otherInformationSection = {
    name: 'otherInformation',
    title: 'Other Information',
    showLegend: true,
    containsDimensions: true,
    fields: [
      ...dimensionFields,
      {
        name: 'isWithRectifyingEntries',
        type: 'checkbox',
        text: 'With Rectifying Entries',
        floatingLabel: true
      },
      {
        name: 'isWithUnposted',
        type: 'checkbox',
        text: 'With Unposted Entries',
        floatingLabel: true
      }
    ]
  };

  return (
    <div className="mt-1">
      <Tabs
        activeKey={currentType}
        mountOnEnter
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
            sections={[glSection, dateRangeSection, otherInformationSection]}
            setFields={setFields}
            currentType={currentType}
            accountTypeList={accountTypeList}
            dimensionFields={dimensionFields}
            dimensionLoading={dimensionLoading}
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
              supplerSection,
              dateRangeSection,
              otherInformationSection
            ]}
            setFields={setFields}
            currentType={currentType}
            dimensionFields={dimensionFields}
            dimensionLoading={dimensionLoading}
            initialFormValue={
              accountTypeMap?.get(postingKeyTypes?.Vendor)?.reqModel
            }
          />
        </Tab>
        <Tab
          eventKey={postingKeyTypes?.Customer}
          title={accountTypeMap?.get(postingKeyTypes?.Customer)?.tabTitle}>
          <Forms
            key={currentType + '-' + documentTypesList.length}
            sections={[
              customerSection,
              dateRangeSection,
              otherInformationSection
            ]}
            setFields={setFields}
            currentType={currentType}
            dimensionFields={dimensionFields}
            dimensionLoading={dimensionLoading}
            initialFormValue={
              accountTypeMap?.get(postingKeyTypes?.Customer)?.reqModel
            }
          />
        </Tab>
        <Tab
          eventKey={postingKeyTypes?.Employee}
          title={accountTypeMap?.get(postingKeyTypes?.Employee)?.tabTitle}>
          <Forms
            key={currentType + '-' + documentTypesList.length}
            sections={[
              employeeSection,
              dateRangeSection,
              otherInformationSection
            ]}
            setFields={setFields}
            currentType={currentType}
            dimensionFields={dimensionFields}
            dimensionLoading={dimensionLoading}
            initialFormValue={
              accountTypeMap?.get(postingKeyTypes?.Employee)?.reqModel
            }
          />
        </Tab>
        <Tab
          eventKey={postingKeyTypes?.Feeder}
          title={accountTypeMap?.get(postingKeyTypes?.Feeder)?.tabTitle}>
          <Forms
            key={currentType + '-' + documentTypesList.length}
            sections={[
              feederSection,
              dateRangeSection,
              otherInformationSection
            ]}
            setFields={setFields}
            currentType={currentType}
            dimensionFields={dimensionFields}
            dimensionLoading={dimensionLoading}
            initialFormValue={
              accountTypeMap?.get(postingKeyTypes?.Feeder)?.reqModel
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
