import React, { useState, useEffect } from 'react';
import {
  Button,
  Table,
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { MdAddCircle, MdRemoveCircle, MdDelete } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import CommonTable from '../../components/common/CommonTable';
import { API } from '../../api/endpoints';
import CommonInputFields from '../../components/common/CommonInputFields';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { isEmptyObject } from '../../utils/commonFunc';
import { parseToIntOrNull } from '../../utils/other-text';
import {
  accountNameNumberMapOnView,
  postingKeyTypes
} from '../../utils/constants';
import InvoiceCommonDetails from '../../components/invoice/InvoiceCommonDetails';
import transactionPDFMaker from '../../components/pdf/transactionPDFMaker';
import CommonTooltip from '../../components/common/CommonTooltip';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import useAccessPermission from '../../hooks/useAccessPermission';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { getActiveBranch } from '../../../utilities/localStorage';

const VoucherTypeParticularMapCreate = () => {
  const branch = getActiveBranch();

  const { hasAddPermission } = useAccessPermission();

  const initialInvoiceProps = {
    isReport: true,
    transNo: 'XXXX-XXXX',
    transDate: new Date(),
    cModuleWiseTransactionDetails: [],
    totalDrCrAmount: 0,
    entryUser: 'XXXX XXXX',
    postingUser: 'XXXX XXXX',
    entryDate: new Date(),
    postingDate: new Date(),
    genParticularValue: 'XXXX XXXXX XXXXX XX XXXXXXXX',
    voucherCategoryName: 'XXXX',
    postingStatus: false
  };

  const [deletableData, setDeletableData] = useState([]);
  const [previewNarration, setPreviewNarration] = useState('');
  const [existingMap, setExistingMap] = useState([]);
  const [
    mappedCModuleWiseTransactionDetails,
    setMappedCModuleWiseTransactionDetails
  ] = useState([]);

  const { VOUCHER_TYPE_PARTICULAR, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const voucherTypeParticularItemSchema = yup.object().shape({
    accountCode: yup.string().trim().required('Required field'),
    chartOfAccountId: yup.string().trim().required('Select a chart of account'),
    isDebit: yup.boolean(),
    isIdentifierRequired: yup.boolean(),
    defaultValue: yup
      .number()
      .nullable()
      .transform((value, originalValue) => {
        if (
          originalValue === '' ||
          originalValue === null ||
          originalValue === undefined
        ) {
          return null;
        }
        return Number(originalValue);
      })
  });

  const voucherTypeParticularSchema = yup
    .object({
      voucherTypeId: yup.string().trim().required('Select a voucher type'),
      voucherParticularListDtos: yup
        .array()
        .of(voucherTypeParticularItemSchema)
        .required()
    })
    .required();

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    watch,
    trigger,
    formState: { errors, isDirty },
    clearErrors
  } = useForm({
    resolver: yupResolver(voucherTypeParticularSchema),
    defaultValues: {
      voucherTypeId: '',
      voucherParticularListDtos: []
    }
  });

  // small state to force rerender of default dropdowns when options array changes
  const [optionsVersion, setOptionsVersion] = useState({});
  const bumpOptionsVersion = (index) =>
    setOptionsVersion((s) => ({ ...s, [index]: (s[index] || 0) + 1 }));

  const handleNewRow = () => {
    append({
      voucherParticularId: '',
      reconGlId: '',
      reconGlOptions: [],
      particularOptions: [],
      defaultValueOptions: [],
      isReceivedFromPayload: false,
      defaultValue: null,
      accountCode: ''
    });
  };

  const clearDefaultOptionsForIndex = async (index) => {
    setValue(`voucherParticularListDtos[${index}].defaultValue`, null, {
      shouldDirty: true,
      shouldTouch: true
    });
    setValue(`voucherParticularListDtos[${index}].defaultValueOptions`, [], {
      shouldDirty: true,
      shouldTouch: true
    });

    // allow react to settle and then trigger so controlled components re-read
    // await new Promise((r) => setTimeout(r, 10));
    // try {
    //   await trigger(`voucherParticularListDtos.${index}.defaultValue`);
    // } catch (e) {}

    bumpOptionsVersion(index);
  };

  const handleChange = async (data, field, index = null) => {
    const genericControl = `voucherParticularListDtos[${index}].`;

    // null data block
    if (isEmptyObject(data)) {
      if (field?.name === 'chartOfAccountId') {
        setValue(`${genericControl}accountCode`, null);
        setValue(`${genericControl}reconGLFor`, null);
        setValue(`${genericControl}chartOfAccountId`, null);
        // setValue(`${genericControl}accountNo`, '');
        clearDefaultOptionsForIndex(index);
      } else {
        setValue(`${genericControl}${field?.name}`, null);
      }
      return;
    }

    //top most field
    if (field?.name === 'voucherTypeId') {
      setPreviewNarration(data?.name ?? '');
      setValue('voucherTypeId', data?.id ?? data);
      return;
    }

    // COA field in the table
    if (field?.name === 'chartOfAccountId' && index !== null) {
      setValue(`${genericControl}accountCode`, data?.accountCode);
      setValue(`${genericControl}reconGLFor`, data?.reconGLType);
      setValue(`${genericControl}chartOfAccountId`, data?.id);
      // setValue(`${genericControl}accountNo`, data?.accountNo ?? '');

      await clearDefaultOptionsForIndex(index);

      //if it is not reconGL no further operation
      if (!data?.isReconGL) return;

      //if it is  reconGL prepare endpoint
      const reconType = data?.reconGLType;
      let reqURL = '';
      switch (reconType) {
        case postingKeyTypes.GL:
          reqURL = `${API.GlCode}?allowedTransaction=a&getAll=true&isReconGL=${data?.isReconGL}&isPrivateGl=true`;
          break;
        case postingKeyTypes.Bank:
          reqURL = API.DROPDOWN_ACCOUNT;
          break;
        case postingKeyTypes.Gateway:
          reqURL = API.GATEWAY_DD;
          break;
        case postingKeyTypes.Vendor:
          reqURL = `${API.SUPPLIER_INDICATOR_LIST}?type=${reconType}`;
          break;
        case postingKeyTypes.Customer:
          reqURL = `${API.CUSTOMER_INDICATOR_LIST}?type=${reconType}`;
          break;
        default:
          await clearDefaultOptionsForIndex(index);
          return;
      }

      //check local cache
      if (apiCache.has(reqURL)) {
        const cached = apiCache.get(reqURL);
        setDynamicAccountList(cached, index, reconType);
        return;
      }

      //if not in local cache
      try {
        const response = await accountingAxiosInstance.get(reqURL);
        const respData = response?.data?.data || [];
        setApiCache((prev) => {
          const m = new Map(prev);
          m.set(reqURL, respData);
          return m;
        });
        setDynamicAccountList(respData, index, reconType);
      } catch (err) {
        console.error('Error fetching recon list', err);
        await clearDefaultOptionsForIndex(index);
      }
      return;
    }

    // other fields in the table SBU, Service Line etc..
    setValue(`${genericControl}${field?.name}`, data?.id ?? data);
  };

  const setDynamicAccountList = (respData, index, reconGlType) => {
    const dynamicAccountList = (respData || [])
      .map((item) => {
        if (reconGlType === postingKeyTypes.Vendor)
          return {
            // code: `${item?.supplierCode} ${item?.supplierName}`,
            name: `(${item?.supplierCode}) ${item?.supplierName}`,
            id: item?.id,
            // indicatorDropdown: item?.indicatorDropdown,
            type: reconGlType
          };
        if (reconGlType === postingKeyTypes.Customer)
          return {
            // code: `${item?.customerCode} ${item?.customerName}`,
            name: `(${item?.customerCode}) ${item?.customerName}`,
            id: item?.id,
            // indicatorDropdown: item?.indicatorDropdown,
            type: reconGlType
          };
        if (reconGlType === postingKeyTypes.Bank)
          return {
            // code: `${item?.code} ${item?.name}`,
            name: `(${item?.code}) ${item?.name}`,
            id: item?.id,
            indicatorDropdown: [],
            type: reconGlType
          };
        if (reconGlType === postingKeyTypes.Gateway)
          return {
            // code: `${item?.code} ${item?.name}`,
            name: `(${item?.code}) ${item?.name}`,
            id: item?.id,
            indicatorDropdown: [],
            type: reconGlType
          };
        if (reconGlType === postingKeyTypes.GL)
          return {
            // code: `${item?.accountNo} ${item?.accName}`,
            name: `(${item?.accountNo}) ${item?.accName}`,
            id: item?.id,
            indicatorDropdown: [],
            type: reconGlType
          };
        return null;
      })
      .filter(Boolean);

    setValue(
      `voucherParticularListDtos[${index}].defaultValueOptions`,
      dynamicAccountList
    );
    bumpOptionsVersion(index);
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'voucherParticularListDtos'
  });

  const { data: operationVoucherTypeList, isLoading: isLoadingMap } = useGET(
    `${API.GET_OPERATION_TYPE_MAP}?voucherTypeId=${watch('voucherTypeId')}`,
    null,
    watch('voucherTypeId') > 0
  );

  const { data: coaResp } = useGET(
    `${API.GlCode}?allowedTransaction=a&getAll=true&isPrivateGl=true`
  );

  // const { data: { data: profitCenterOptions= [] } = {} } = useGET(
  //   `${API.GET_PROFIT_CENTERS}`
  // );
  // const { data: { data: sbuOptions= [] } = {} } = useGET(
  //   `${API.GetDropdownForBusinessCenters}`
  // );
  // const { data: { data: financialCenterOptions= [] } = {} } = useGET(
  //   `${API.GET_FINANCIAL_CENTERS}`
  // );

  const { data: { data: departmentOptions = [] } = {} } = useGET(
    `${API.GET_DEPARTMENTS}`
  );
  const { data: { data: airportList = [] } = {} } = useGET(
    `${API.DropdownForAirport}?isActive=true&branchId=${branch?.branchId}`
  );
  const { data: { data: posList = [] } = {} } = useGET(
    `${API.DropdownForPOS}?isActive=true&branchId=${branch?.branchId}`
  );

  const STATIC_ID = 12345000;

  const coaOptions =
    coaResp?.data?.map((c) => ({
      ...c,
      id: c?.id === 0 ? STATIC_ID : c?.id,
      name:
        c?.accountNo && c?.accName
          ? `${c.accountNo} - ${c.accName}`
          : c?.accName || c?.accountNo || 'Unknown'
    })) ?? [];

  const accountInfo = (str) => {
    if (!str) return { accNumber: '', accName: '' };
    const match = str.match(/^\(([^)]+)\)\s*(.*)$/);
    if (!match) {
      return { accNumber: '', accName: str };
    }

    const [, number, name] = match;
    return { accNumber: number, accName: name };
  };

  // const accountInfo = (str) => {
  //   const match = str?.match(/^\((\d+)\)\s*(.+)$/);
  //   return { accNumber: match?.[1]?.trim() || null, accName: match?.[2]?.trim() || null };
  // };

  // const postingKeyTypeFallbackMap = new Map([[1, 'supplier'], [2, 'customer'], [3, 'bank'], [4, 'coa'], [5, 'gateway']]);

  const transactionDataTransform = (data) => {
    if (!Array.isArray(data)) return [];
    const orderedData = orderTransactionDataWithSorting(
      data,
      'voucherParticularName'
    );
    return (orderedData || []).map((item) => {
      const isDebitAmount = item?.isDebit;
      const account = item?.reconGlForName
        ? accountInfo(item?.defaultValueName)
        : {};
      // const account = item?.isUsingDefault ? accountInfo(item?.defaultAccount) : {};
      const fallback = (type) => type.toUpperCase();

      return {
        ...item,
        accName: item?.accountName,
        accNo: item?.accountNo,

        // accName: account.accName || fallback(`${postingKeyTypeFallbackMap.get(item?.postingKeyType)} account name`),
        // accNo: account.accNumber || fallback(`${postingKeyTypeFallbackMap.get(item?.postingKeyType)} account number`),

        postingKeyType: item?.reconGlForName
          ? postingKeyTypes[item?.reconGlForName]
          : 4,
        isDebitAmount,
        accountParticular: item?.accountCode || '',
        bankAccountName: account.accName || fallback('bank account name'),
        bankAccountNo: account.accNumber || fallback('bank account number'),
        customerName: account.accName || fallback('customer account name'),
        customerCode: account.accNumber || fallback('customer account number'),
        supplierName: account.accName || fallback('supplier account name'),
        supplierCode: account.accNumber || fallback('supplier account number'),
        chartofAccountName: item?.accountName || fallback('gl account name'),
        chartOfAccountNo: item?.accountNo || fallback('gl account number')

        // accountParticular: `${item?.voucherParticularName} (${item?.voucherParticularCode})`,
        // bankAccountName: account.accName || fallback('bank account name'),
        // bankAccountNo: account.accNumber || fallback('bank account number'),
        // customerName: account.accName || fallback('customer account name'),
        // customerCode: account.accNumber || fallback('customer account number'),
        // supplierName: account.accName || fallback('supplier account name'),
        // supplierCode: account.accNumber || fallback('supplier account number'),
        // chartofAccountName: !item?.isUsingDefault && parseInt(item?.reconGlId) > 0 ? item?.reconGlName : account.accName || fallback('gl account name'),
        // chartOfAccountNo: !item?.isUsingDefault && parseInt(item?.reconGlId) > 0 ? item?.reconGlAccNo : account.accNumber || fallback('gl account number')
      };
    });
  };

  useEffect(() => {
    const temp = transactionDataTransform(operationVoucherTypeList?.data);
    setExistingMap(temp);
    setMappedCModuleWiseTransactionDetails(temp);
  }, [operationVoucherTypeList]);

  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}`
  );
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  // const { data: postingKeyList } = useGET(API.POSTING_KEYS_DD);

  const fnClear = () => {
    reset({ voucherParticularListDtos: [] });
    setDeletableData([]);
    setExistingMap([]);
    setMappedCModuleWiseTransactionDetails([]);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    fnClear();
  };

  const sanitizeParticularItem = (item) => ({
    id: item?.id === STATIC_ID ? 0 : parseToIntOrNull(item?.id) || 0,
    accountCode: item?.accountCode || null,
    chartOfAccountId:
      parseToIntOrNull(item?.chartOfAccountId) === STATIC_ID
        ? null
        : parseToIntOrNull(item?.chartOfAccountId),

    // profitCenterId: parseToIntOrNull(item?.profitCenterId),
    // businessCenterId: parseToIntOrNull(item?.businessCenterId),
    // financialCenterId: parseToIntOrNull(item?.financialCenterId),

    departmentSetupId: parseToIntOrNull(item?.departmentSetupId),
    airportId: parseToIntOrNull(item?.airportId),
    posId: parseToIntOrNull(item?.posId),
    isDebit: !!item?.isDebit,
    isIdentifierRequired: !!item?.isIdentifierRequired,
    defaultValue: item?.defaultValue || null,
    reconGLFor: parseToIntOrNull(item?.reconGLFor)

    // voucherTypeId:
    //   parseToIntOrNull(item?.voucherTypeId) ||
    //   parseToIntOrNull(getValues('voucherTypeId')) ||
    //   0,
    // displayTitle: item?.displayTitle || '',
    // accountNo: item?.accountNo || '',
  });

  const sanitizeFormData = (formData) => ({
    voucherTypeId: parseToIntOrNull(formData?.voucherTypeId),
    addedItems: (formData?.voucherParticularListDtos || []).map(
      sanitizeParticularItem
    ),
    deletedItems: (formData?.deletedItems || []).map(sanitizeParticularItem)
  });

  const onSubmit = (data) => {
    data.deletedItems = deletableData;
    const formData = sanitizeFormData(data);
    // console.log(formData);
    if (
      (formData?.deletedItems?.length || 0) > 0 ||
      (formData?.addedItems?.length || 0) > 0
    ) {
      mutate(formData);
    } else notifyError('At least one row must be selected!');
  };

  const addEndPint = API.ADD_VOUCHER_TYPE_AND_CHART_OF_ACCOUNT_MAP;
  const { mutate, isLoading } = usePost(addEndPint, onSuccess);

  const fieldsOutsideTable = [
    {
      label: 'Voucher Type',
      name: 'voucherTypeId',
      options: VoucherTypeOptions
    }
  ];

  const fieldsInsideTable = [
    {
      label: 'Account Code',
      name: 'accountCode',
      type: 'text',
      placeholder: 'Auto-fill',
      disabled: true,
      styles: { width: '100px' }
    },
    {
      label: 'Chart of Account',
      name: 'chartOfAccountId',
      type: 'searchableDropdown',
      options: coaOptions,
      styles: { minWidth: '250px' }
    },
    // {
    //   label: 'SBU',
    //   name: 'businessCenterId',
    //   type: 'searchableDropdown',
    //   options: sbuOptions,
    //   styles: { minWidth: '120px' }
    // },
    // {
    //   label: 'Service Line',
    //   name: 'profitCenterId',
    //   type: 'searchableDropdown',
    //   options: profitCenterOptions,
    //   styles: { minWidth: '120px' }
    // },
    {
      label: 'Department',
      name: 'departmentSetupId',
      type: 'searchableDropdown',
      options: departmentOptions,
      styles: { minWidth: '120px' }
    },
    {
      label: 'Airport',
      name: 'airportId',
      type: 'searchableDropdown',
      options: airportList,
      styles: { minWidth: '120px' }
    },
    {
      label: 'POS',
      name: 'posId',
      type: 'searchableDropdown',
      options: posList,
      styles: { minWidth: '120px' }
    },
    // {
    //   label: 'Financial Center',
    //   name: 'financialCenterId',
    //   type: 'searchableDropdown',
    //   options: financialCenterOptions,
    //   styles: { minWidth: '150px' }
    // },
    {
      label: 'Is Debit',
      name: 'isDebit',
      type: 'checkbox',
      styles: { maxWidth: '120px' }
    },
    {
      label: 'Identifier Required',
      name: 'isIdentifierRequired',
      type: 'checkbox',
      styles: { maxWidth: '120px' }
    },
    {
      label: 'Default Value',
      name: 'defaultValue',
      type: 'searchableDropdown',
      styles: { minWidth: '200px' },
      getOptions: (index) =>
        watch(`voucherParticularListDtos.${index}.defaultValueOptions`) || []
    }
  ];

  const [apiCache, setApiCache] = useState(new Map());

  const handleIndividualDelete = (data) => {
    setDeletableData((prev) => [...prev, ...[data]]);
    const remainingMap = existingMap?.filter((item) => item?.id !== data?.id);
    const temp = transactionDataTransform(remainingMap);
    setExistingMap(temp);
    setMappedCModuleWiseTransactionDetails(temp);
  };

  const headings = [
    { label: 'Account Code', key: 'accountCode' },
    { label: 'Account Number', key: 'accountNo' },
    { label: 'Account Name', key: 'accountName' },
    { label: 'Profit Center', key: 'profitCenterName' },
    { label: 'Business Center', key: 'businessCenterName' },
    { label: 'Department', key: 'departmentSetuoName' }, // object has typo
    { label: 'Financial Center', key: 'financialCenterName' },
    {
      label: 'Identifier Required',
      key: 'isIdentifierRequired',
      render: (v) => (v ? '🟢 Yes' : '🟤 No')
    },
    {
      label: 'Is Debit',
      key: 'isDebit',
      render: (v) => (v ? 'Debit' : 'Credit')
    }
  ];

  const actionIcons = [
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleIndividualDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const [accordionKey, setAccordionKey] = useState(null);
  const [accordionPreview, setAccordionPreview] = useState(null);

  useEffect(() => {
    if (watch('voucherTypeId') > 0) setAccordionKey('0');
    else {
      setAccordionKey(null);
      setAccordionPreview(null);
    }
  }, [watch('voucherTypeId')]);

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    ...initialInvoiceProps,
    voucherDetails:
      mappedCModuleWiseTransactionDetails?.map((item) => ({
        ...item,
        accName: item?.chartofAccountName,
        accNo: item?.chartOfAccountNo,
        indicator: `${item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accName]} (${item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accNo]})`
      })) || [],
    genParticular: previewNarration || initialInvoiceProps.genParticularValue,
    postingBy: initialInvoiceProps.postingUser,
    voucherCategory: initialInvoiceProps.voucherCategoryName
  });

  return (
    <>
      <PageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={VOUCHER_TYPE_PARTICULAR}
      />

      {hasAddPermission ? (
        <div className="card">
          <div className="card-body">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="row mx-2 d-flex align-items-center justify-content-end">
                {fieldsOutsideTable.map((field, index) => (
                  <div className="col-xl-6" key={index}>
                    <CommonInputFields
                      name={field?.name}
                      label={field?.label}
                      options={field?.options}
                      onChangeHandler={(data) => handleChange(data, field)}
                      errors={errors}
                      control={control}
                      type={'searchableDropdown'}
                      labelKey={'name'}
                      valueKey={'id'}
                      floatingLabel={false}
                      required={true}
                      isClearable={true}
                      optionMaxWidth={'400px'}
                    />
                  </div>
                ))}
              </div>

              <div className="row p-2">
                <Accordion
                  activeKey={accordionKey}
                  onSelect={(key) => setAccordionKey(key)}>
                  <AccordionItem eventKey="0">
                    <AccordionHeader>
                      <span className="fs-5 fw-bold">
                        Existing {VOUCHER_TYPE_PARTICULAR}
                      </span>
                    </AccordionHeader>
                    <AccordionBody>
                      {watch('voucherTypeId') > 0 && (
                        <CommonTable
                          headings={headings}
                          data={existingMap || []}
                          isLoading={isLoadingMap}
                          page={1}
                          size={20}
                          actionIcons={actionIcons}
                          isActionSticky={true}
                          disablePagination={true}
                        />
                      )}
                    </AccordionBody>
                  </AccordionItem>
                </Accordion>
              </div>

              <div className="row p-2">
                <Accordion
                  activeKey={accordionPreview}
                  onSelect={(key) => setAccordionPreview(key)}>
                  <AccordionItem eventKey="0">
                    <AccordionHeader>
                      <span className="fs-5 fw-bold">
                        Existing Invoice Preview
                      </span>
                    </AccordionHeader>
                    <AccordionBody>
                      <div
                        className="p-3"
                        style={{
                          border: '1px dashed var(--primary)',
                          borderRadius: '0.65rem',
                          backgroundColor: 'rgba(190, 183, 176, 0.05)'
                        }}>
                        <div className="d-flex justify-content-end my-3 mx-4 gap-2">
                          <CommonTooltip text={'Print'}>
                            <button
                              type="button"
                              onClick={() => printPDFprint(docDef)}
                              className={`btn btn-success shadow sharp me-1`}
                              disabled={isLoading}>
                              <BsPrinter className="fs-3" />
                            </button>
                          </CommonTooltip>

                          <CommonTooltip text={'PDF'}>
                            <button
                              type="button"
                              onClick={() =>
                                printPDF(docDef, 'Preview Invoice')
                              }
                              className={`btn btn-success shadow sharp me-1`}
                              disabled={isLoading}>
                              <BsFiletypePdf className="fs-3" />
                            </button>
                          </CommonTooltip>
                        </div>

                        <InvoiceCommonDetails
                          {...initialInvoiceProps}
                          genParticularValue={
                            previewNarration ||
                            initialInvoiceProps.genParticularValue
                          }
                          cModuleWiseTransactionDetails={
                            mappedCModuleWiseTransactionDetails
                          }
                        />
                      </div>
                    </AccordionBody>
                  </AccordionItem>
                </Accordion>
              </div>

              <>
                <div className="row ps-2 pe-2">
                  <h4 className="card-title">New Map</h4>
                  <div className="table-scroll-wrapper">
                    <Table
                      className="primary-table-bordered table-bordered"
                      responsive>
                      <thead className="thead-primary">
                        <tr className="bg-primary">
                          {/* <th>SL</th> */}
                          <th>Code</th>
                          <th>Chart of Account</th>
                          {/* <th>SBU</th>
                          <th>Service Line</th> */}
                          <th>Department</th>
                          <th>Airport</th>
                          <th>SBU</th>
                          {/* <th>Financial Center</th> */}
                          <th>Is Debit</th>
                          <th>Identifier</th>
                          <th>Default Value</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {fields.map((item, index) => (
                          <React.Fragment key={item.id}>
                            <tr>
                              {/* <td>{index + 1}</td> */}
                              {fieldsInsideTable.map((field, locIndex) => (
                                <td key={locIndex}>
                                  <div style={{ ...field?.styles }}>
                                    <CommonInputFields
                                      name={`voucherParticularListDtos[${index}].${field?.name}`}
                                      nestedData
                                      errors={errors}
                                      control={control}
                                      type={field?.type}
                                      placeholder={field.placeholder}
                                      noBottomMargin
                                      disabled={field?.disabled}
                                      key={
                                        field?.name === 'defaultValue'
                                          ? `default-${index}-${optionsVersion[index] || 0}`
                                          : undefined
                                      }
                                      {...(field?.type === 'searchableDropdown'
                                        ? {
                                            options:
                                              field?.name === 'defaultValue'
                                                ? field.getOptions(index)
                                                : field?.options,
                                            onChangeHandler: (data) =>
                                              handleChange(data, field, index),

                                            labelKey: 'name',
                                            valueKey: 'id',
                                            isClearable: true,
                                            // optionMaxWidth: '400px',
                                            readOnly: !(field?.name ===
                                            'chartOfAccountId'
                                              ? coaOptions?.length
                                              : field?.name === 'defaultValue'
                                                ? field.getOptions(index)
                                                    ?.length
                                                : field?.options?.length)
                                          }
                                        : {
                                            // onChange: (fieldValue) =>
                                            //   handleCheckboxField(
                                            //     fieldValue,
                                            //     field?.name,
                                            //     index
                                            //   ),
                                            text:
                                              field?.type === 'checkbox'
                                                ? watch(
                                                    `voucherParticularListDtos[${index}].${field?.name}`
                                                  )
                                                  ? 'Yes'
                                                  : 'No'
                                                : undefined
                                          })}
                                    />
                                  </div>
                                </td>
                              ))}

                              <td>
                                <div
                                  style={{
                                    maxWidth: '50px',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                  }}>
                                  <Button
                                    onClick={() => remove(index)}
                                    className="p-0 m-0"
                                    variant="none">
                                    <MdRemoveCircle
                                      style={{
                                        fontSize: '30px',
                                        color: 'red'
                                      }}
                                    />
                                  </Button>
                                </div>
                              </td>
                            </tr>

                            {errors?.voucherParticularListDtos?.[index]
                              ?.root && (
                              <tr>
                                <td colSpan={8}>
                                  <p className="text-danger m-0 ps-2">
                                    {
                                      errors.voucherParticularListDtos[index]
                                        .root.message
                                    }
                                  </p>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </Table>
                  </div>

                  <div className="row mt-2">
                    <div className="d-flex justify-content-end">
                      <Button
                        type="button"
                        style={{
                          justifyContent: 'center',
                          alignItems: 'center',
                          display: 'flex',
                          border: '1px solid green'
                        }}
                        variant="none"
                        onClick={handleNewRow}>
                        <MdAddCircle
                          style={{
                            width: '30px',
                            height: '30px',
                            color: 'green'
                          }}
                        />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="d-flex justify-content-center gap-3 mt-4">
                    <button
                      type="reset"
                      className="btn btn-danger"
                      onClick={fnClear}
                      disabled={isLoading || !isDirty}>
                      Reset
                    </button>
                    <button
                      type="submit"
                      className="btn btn-success"
                      disabled={isLoading || !isDirty}>
                      Save
                    </button>
                  </div>
                </div>
              </>
            </form>
          </div>
        </div>
      ) : (
        <UnauthorizedError />
      )}
    </>
  );
};

export const orderTransactionDataWithSorting = (
  data = [],
  sortBy = 'accountParticular'
) => {
  if (!Array.isArray(data)) return [];
  const debitItems = [];
  const creditItems = [];
  for (const item of data) {
    if (item?.isDebit) debitItems.push(item);
    else creditItems.push(item);
  }
  //old deprecated code
  // const sortByVoucherCode = (a, b) =>
  //   (a?.[sortBy] || '')?.localeCompare(b?.[sortBy] || '');

  const sortByVoucherCode = (a, b) => {
    const valA = a?.[sortBy];
    const valB = b?.[sortBy];

    // If both values are numbers → numeric sort
    if (typeof valA === 'number' && typeof valB === 'number') {
      return valA - valB;
    }

    // Otherwise → string sort
    return `${valA ?? ''}`.localeCompare(`${valB ?? ''}`);
  };

  const orderedDebitItems = debitItems?.sort(sortByVoucherCode);
  const orderedCreditItems = creditItems?.sort(sortByVoucherCode);
  return [...orderedDebitItems, ...orderedCreditItems];
};

export default VoucherTypeParticularMapCreate;

