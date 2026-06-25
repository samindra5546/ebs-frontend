import { yupResolver } from '@hookform/resolvers/yup';
import { useCallback, useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { API as ReqAPI } from '../../../../requisition/api/endpoints';
import RequisitionUseGet from '../../../../requisition/hooks/useGet';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import { Accordion, Button, Col, Row } from 'react-bootstrap';
import { postingKeyTypesMap } from '../../../utils/constants';
import formatDate from '../../../utils/formatDate';
import CommonInputFields from '../../common/CommonInputFields';
import CommonModal from '../../common/CommonModal';
import SearchModal from '../../common/SearchModal';
import { singleVoucherValidation } from '../Helpers365/SingleVoucherValidation';
import EntryTable from './components/EntryTable/EntryTable';
import VoucherHeaderForm from './components/VoucherHeaderForm';
import CurrencyRateSection from './components/CurrencyRateSection';
import BankChequeSection from './components/BankChequeSection';
import AttachmentsSection from './components/AttachmentsSection';

import useDimensionsField from './hooks/useDimensionsField';
import useCurrencyRates from './hooks/useCurrencyRates';
import useReconDropdown from './hooks/useReconDropdown';
import useVoucherAccounts from './hooks/useVoucherAccounts';
import useVoucherTemplates from './hooks/useVoucherTemplates';
import useVoucherSubmit from './hooks/useVoucherSubmit';
import {
  initialValues,
  journalDetailSingleRow,
  reverseMetaData
} from '../Helpers365/initialConfiguration';

import { AccountingComponentCode } from '../../../../constants/PermissionComponentCode';
import { getActiveBranch } from '../../../../utilities/localStorage';
import useAccessPermission from '../../../hooks/useAccessPermission';
import useVoucherTotals from './hooks/useVoucherTotals';

const Journals = ({
  invoiceDataRefetch = () => {},
  invoiceEditData = {},
  hasInvoiceId = false,
  getMenuName = () => {},
  resetInvoiceEditData = async () => {}
}) => {
  const activeBranch = getActiveBranch();
  const isActiveBranchCurrencyBDT =
    activeBranch?.currencyCode?.toLowerCase() === 'bdt';

  const [reqID, setReqID] = useState('');
  const [reqAttachments, setReqAttachments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [saveTempModal, setSaveTempModal] = useState(false);
  const [tempName, setTempName] = useState('');
  const [includeChequeInfo, setIncludeChequeInfo] = useState(false);
  const [shouldResetForm, setShouldResetForm] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState(null);

  const [isResponsive, setIsResponsive] = useState(window.innerWidth <= 1980);

  const { hasPermission: hasSingleVoucherExcludePermission } =
    useAccessPermission(AccountingComponentCode.TaxPermission);

  useEffect(() => {
    const handleResize = () => {
      setIsResponsive(window.innerWidth <= 1980);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const postingKeyCategoryTypesMap = new Map([
    ['/supplier-invoice', 1],
    ['/customer-invoice', 2],
    ['/bank-payment', 3],
    ['/jv-entry', 4]
  ]);

  const location = useLocation();
  const { pathname } = location || {};

  const currentPostingKeyCategoryId = getMenuName({
    pathname,
    MapToCheck: postingKeyCategoryTypesMap
  });

  //financial year info
  const { data: yearInfo } = useGET(API.FinancialDateTransaction);

  const { data: documentTypeList } = useGET(API.DOCUMENT_TYPES_DD, {
    typeId: currentPostingKeyCategoryId
  });

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isDirty, dirtyFields },
    trigger
  } = useForm({
    resolver: yupResolver(singleVoucherValidation),
    defaultValues: initialValues,
    values: hasInvoiceId
      ? {
          ...invoiceEditData,
          voucherCategoryCode: documentTypeList?.data?.find(
            (item) => item?.id === invoiceEditData?.voucherCategoryId
          )?.code,
          transactionDetailsGlobals:
            invoiceEditData?.moduleWiseTransactionDetails?.map((item) => ({
              ...item,
              ...reverseMetaData(item?.metaData),
              accountNo:
                item?.chartOfAccountNo ||
                item?.customerCode ||
                item?.supplierCode ||
                item?.bankAccountNo ||
                item?.reconGlNo,
              accName:
                item?.chartofAccountName ||
                item?.customerName ||
                item?.supplierName ||
                item?.bankAccountName,
              type: item?.postingKeyType || null,
              reconGlId: item?.reconGlId || null,
              scbId:
                item?.customerId ||
                item?.supplierId ||
                item?.bankAccountId ||
                null,
              isReconGl: !!(item?.reconGlId && item?.reconGlName),
              // isDebit: postingKeyList?.data?.find(
              //   (p) => p?.id === parseInt(item?.postingKeyId)
              // )?.isDebit,
              chartofAccountId:
                item?.customerId ||
                item?.supplierId ||
                item?.bankAccountId ||
                null,
              drAmount:
                parseFloat(item?.drCrAmount) > 0
                  ? parseFloat(item?.drCrAmount)
                  : null,
              crAmount:
                parseFloat(item?.drCrAmount) < 0
                  ? parseFloat(Math.abs(item?.drCrAmount))
                  : null,
              accParticular: item?.accountParticular || null
            })),
          transDate: formatDate(invoiceEditData?.transDate),
          requisitionId: invoiceEditData?.requisitionNo || null,
          bankId: invoiceEditData?.bankCheque?.bankId || null,
          bankBranchId: invoiceEditData?.bankCheque?.bankBranchId || null,
          bankAccountNo: invoiceEditData?.bankCheque?.bankAccountNo || null,
          paymentMode: invoiceEditData?.paymentMode || null,
          referenceCode: invoiceEditData?.referenceCode || null,
          party: invoiceEditData?.bankCheque?.party || null,
          chequeNo: invoiceEditData?.bankCheque?.chequeNo || null,
          chequeType: invoiceEditData?.bankCheque?.chequeType || null,
          passDate: invoiceEditData?.bankCheque?.passDate || null,
          expireDate: invoiceEditData?.bankCheque?.expireDate || null,

          rateType: invoiceEditData?.rateInformation?.rateType,
          isRateModified: !!invoiceEditData?.rateInformation?.isRateModified,
          usdToTargetRate:
            invoiceEditData?.rateInformation?.usdToTargetRate || null,
          usdToBDTRate: invoiceEditData?.rateInformation?.usdToBDTRate || null
        }
      : initialValues
  });

  // -------------------- Recon (S/C/B) dropdown --------------------
  const { setReqUrl, setCurrentIndex, fetchAccountDetails } = useReconDropdown({
    setValue,
    getValues
  });

  useEffect(() => {
    if (!hasInvoiceId) return;

    if (invoiceEditData?.bankCheque?.id) {
      setValue('checkDetailsForm', 'yes');
      setIncludeChequeInfo(true);
    } else {
      setValue('checkDetailsForm', '');
      setIncludeChequeInfo(false);
    }
    fetchAccountDetails(invoiceEditData);
  }, [hasInvoiceId, invoiceEditData, shouldResetForm]);

  const {
    fields: transactionRow,
    append,
    remove,
    replace
    //resetField
  } = useFieldArray({
    control,
    name: 'transactionDetailsGlobals'
  });

  const transactionDetailsGlobalsList = watch('transactionDetailsGlobals');
  const selectedDocumentType = watch('voucherCategoryCode');

  // -------------------- Dynamic dimensions --------------------
  const {
    dimensionFields,
    getOptions,
    dimensionDropdownHandler,
    handleDimensionChange
  } = useDimensionsField({
    getValues,
    setValue,
    hasInvoiceId,
    invoiceEditData
  });

  // -------------------- Chart of accounts (GL) --------------------
  const {
    allGlFiltered,
    getSelectedValueGlName,
    getItemFromParentGlTable
  } = useVoucherAccounts({
    watch,
    setValue,
    getValues,
    clearErrors,
    setReqUrl,
    setCurrentIndex
  });

  // -------------------- All Dropdowns --------------------
  const isBankPath =
    selectedDocumentType === postingKeyTypesMap.get(3) && includeChequeInfo;

  const { data: { data: rateTypeOptions = [] } = {} } = useGET(
    `${API.GetDropdownForRateTypes}`
  );

  //bank dropdown
  const { data: bankDropOptions } = useGET(API.DROPDOWN_BANK, null, isBankPath);

  //branch dropdown
  const branchURL = !!watch('bankId')
    ? `${API.DROPDOWN_BANK_BRANCH}?bankId=${watch('bankId')}`
    : `${API.DROPDOWN_BANK_BRANCH}`;

  const { data: branchDropOptions } = useGET(
    branchURL,
    null,
    isBankPath && !!watch('bankId')
  );

  const {
    isRateLoaded,
    isRateTypeSelected,
    initialRatesRef,
    handleCurrencyCategory,
    getHelpingText
  } = useCurrencyRates({
    control,
    watch,
    setValue,
    hasInvoiceId,
    invoiceEditData,
    activeBranch,
    isActiveBranchCurrencyBDT
  });

  // -------------------- Templates --------------------
  const {
    templateDropOptions,
    handleTemplateChange,
    handleTemplateValidation,
    handleTemplateAdd,
    handleUpdateTemplate,
    handleTemplateUpdate,
    templateLoading,
    templateUpdateInProgress
  } = useVoucherTemplates({
    watch,
    getValues,
    setValue,
    trigger,
    replace,
    tempName,
    setTempName,
    setSaveTempModal,
    fetchAccountDetails
  });

  //requisition
  const { data: requisitionList } = RequisitionUseGet({
    apiEndpoint: API.get_requisition_dropdown__url
  });
  const requisitionListDD = requisitionList?.data?.map((item) => ({
    code: `${item?.code} (${item?.name})`,
    id: `${item?.code}`
  }));

  const { data: ReqAttachments } = RequisitionUseGet({
    apiEndpoint: `${ReqAPI.GET_ATTACHMENT_BY_ID}/${reqID}`,
    isEnable: reqID ? true : false
  });

  // #endregion

  // -------------------- Helper Functions --------------------
  // #region
  const { totalAmounts, remainingAmounts, exRemainingAmounts, amountInWords } =
    useVoucherTotals(transactionDetailsGlobalsList);

  // -------------------- Submit / reset / attachments --------------------
  const {
    deletedIds,
    storeDeletedIds,
    resetForm,
    submitJournal,
    onInvalidSubmit,
    journalSubmitLoading,
    journalUpdateLoading,
    attachmentLoading,
    attachmentUpdateLoading
  } = useVoucherSubmit({
    control,
    watch,
    getValues,
    setValue,
    reset,
    totalAmounts,
    hasInvoiceId,
    invoiceEditData,
    isBankPath,
    includeChequeInfo,
    initialRatesRef,
    setActiveOverlay,
    setReqAttachments,
    setTempName,
    setShouldResetForm,
    resetInvoiceEditData,
    invoiceDataRefetch
  });

  // const getCurrentBalance = (index) => {
  //   const currentDrAmount =
  //     transactionDetailsGlobalsList?.[index]?.drAmount ?? 0;
  //   const currentCrAmount =
  //     transactionDetailsGlobalsList?.[index]?.crAmount ?? 0;
  //   const currentBalance =
  //     transactionDetailsGlobalsList?.[index]?.currentBalance ?? 0;
  //   const currAccTypeId = parseInt(
  //     transactionDetailsGlobalsList?.[index]?.currentAccTypeId
  //   );
  //
  //   const _currentBalance =
  //     parseFloat(currentBalance || 0) +
  //     (parseFloat(currentDrAmount || 0) - parseFloat(currentCrAmount || 0));
  //
  //   const { amount, transactionType } = formatTransaction(
  //     currAccTypeId,
  //     _currentBalance
  //   );
  //   if (
  //     ((currAccTypeId === ChartOfAccounts.Asset ||
  //       currAccTypeId === ChartOfAccounts.Expense) &&
  //       transactionType === 'Cr.') ||
  //     ((currAccTypeId === ChartOfAccounts.Liability ||
  //       currAccTypeId === ChartOfAccounts.Equity ||
  //       currAccTypeId === ChartOfAccounts.Income) &&
  //       transactionType === 'Dr.')
  //   )
  //     return (
  //       <span className="text-danger">
  //         C.B. : {amount ?? 0} {transactionType}
  //       </span>
  //     );
  //   return (
  //     <span>
  //       C.B. : {amount ?? 0}
  //       {transactionType}
  //     </span>
  //   );
  // };


  const handleCloseModal = () => {
    setShowModal(false);
  };

  //#endregion

  // -------------------- Page Configuration --------------------
  //#region

  const { data: allRefList } = useGET(API.REF_DD);
  const allRefOptions =
    allRefList?.data?.map((item) => ({
      label: `${item?.name}`,
      value: `${item?.name}`
    })) || [];

  const [refOptions, setRefOptions] = useState(allRefOptions);

  const generalSection = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Information',
      showLegend: true,
      fields: [
        {
          label: 'Voucher Type',
          name: 'voucherCategoryId',
          type: 'searchableDropdown',
          options: documentTypeList?.data,
          required: true,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: true
        },
        {
          label: 'Voucher Date',
          name: 'transDate',
          type: 'datePicker',
          disabled: false,
          required: true,
          floatingLabel: true
        },
        {
          label: 'PO Number',
          name: 'purchaseOrderNumber',
          type: 'text',
          placeholder: 'Enter Purchase Order',
          required: false,
          disabled: false,
          floatingLabel: true
        },
        {
          label: 'Reference Number',
          name: 'referenceCode',
          type: 'creatableSearchableDropdown',
          required: false,
          floatingLabel: true
        },
        {
          label: 'Payment Mode',
          name: 'paymentMode',
          type: 'text',
          placeholder: 'Enter Payment Mode',
          required: false,
          disabled: false,
          floatingLabel: true
        }
      ]
    }
  ];

  const currencyRateSection = [
    {
      id: 2,
      name: 'currencyInfo',
      title: 'Rate Information',
      showLegend: true,
      fields: [
        {
          label: 'Rate Type',
          name: 'rateType',
          type: 'searchableDropdown',
          options: rateTypeOptions,
          floatingLabel: true,
          disabled: !isRateLoaded,
          stopRender: false,
          required: true
        },
        {
          label: `1 USD = ${activeBranch?.currencyCode || '[Branch Currency]'}`,
          name: 'usdToTargetRate',
          type: 'text',
          placeholder: 'Auto Fill',
          floatingLabel: true,
          disabled: !isRateTypeSelected,
          stopRender: false,
          highLightKey: 'toTargetHighlightText',
          required: true
        },
        {
          label: `1 USD = BDT`,
          name: 'usdToBDTRate',
          type: 'text',
          placeholder: 'Auto Fill',
          disabled: !isRateTypeSelected,
          floatingLabel: true,
          stopRender: isActiveBranchCurrencyBDT,
          highLightKey: 'toBDThighlightText',
          required: true
        },
        {
          label: `1 ${activeBranch?.currencyCode || '[Branch Currency]'} = BDT`,
          name: 'targetToBdt',
          type: 'text',
          placeholder: 'Auto Fill',
          disabled: true,
          floatingLabel: true,
          stopRender: isActiveBranchCurrencyBDT,
          required: true
        }
      ]
    }
  ];

  const centerSetupSection = [
    {
      id: 2,
      name: 'centerSetup',
      title: 'Center Setup',
      showLegend: true,
      fields: [...dimensionFields]
    }
  ];

  const chequeSection = [
    {
      id: 5,
      name: 'chequeInfo',
      title: 'Cheque Info',
      showLegend: true,
      fields: [
        {
          label: 'Select Bank',
          name: 'bankId',
          type: 'searchableDropdown',
          options: bankDropOptions?.data,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: true,
          required: true,
          isClearable: true
          // noBottomMargin: true
        },
        {
          label: 'Select Branch',
          name: 'bankBranchId',
          type: 'searchableDropdown',
          options: branchDropOptions?.data,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: true,
          required: true,
          isClearable: true
          // noBottomMargin: true
        },
        {
          label: 'Account Number',
          name: 'bankAccountNo',
          type: 'text',
          placeholder: 'Enter Account Number',
          // options: accountDropOptions?.data,
          // dataLabel: 'name',
          // dataValue: 'id',
          floatingLabel: true,
          required: true
          // noBottomMargin: true
        },
        {
          label: 'Party',
          name: 'party',
          type: 'text',
          placeholder: 'Enter Party Name',
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        },
        {
          label: 'Cheque Number',
          name: 'chequeNo',
          type: 'text',
          placeholder: 'Enter Cheque Number',
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        },
        {
          label: 'Cheque Type',
          name: 'chequeType',
          type: 'dropdown',
          placeholder: 'Select One',
          options: [
            { label: 'Receive', value: 1 },
            { label: 'Payment', value: 2 }
          ],
          dataLabel: 'label',
          dataValue: 'value',
          required: true,
          floatingLabel: true
          // disabled: true
          // noBottomMargin: true
        },
        {
          label: 'Cheque Pass Date',
          name: 'passDate',
          type: 'datePicker',
          disabled: false,
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        },
        {
          label: 'Cheque Expired Date',
          name: 'expireDate',
          type: 'datePicker',
          disabled: false,
          required: true,
          floatingLabel: true,
          noBottomMargin: true
        }
      ]
    }
  ];

  const commonSections = [
    ...generalSection,
    ...currencyRateSection,
    {
      id: 3,
      name: 'templateSelection',
      title: 'Template Selection',
      showLegend: true,
      fields: [
        {
          label: 'Select Template',
          name: 'templateId',
          type: 'searchableDropdown',
          options: templateDropOptions?.data,
          dataLabel: 'name',
          dataValue: 'id',
          required: false,
          disabled: false,
          floatingLabel: false,
          noBottomMargin: true
        }
      ]
    },
    {
      id: 3,
      name: 'journalDetails',
      title: 'Details',
      showLegend: true,
      fields: []
    },
    {
      id: 4,
      name: 'attachmentInfo',
      title: 'Attachments',
      showLegend: true,
      fields: []
    },
    ...chequeSection
  ];

  //#endregion

  // -------------------- form management functions --------------------
  //#region
  useEffect(() => {
    setReqAttachments(ReqAttachments?.data);
  }, [ReqAttachments]);

  useEffect(() => {
    if (watch('requisitionId')) {
      const ReqID = requisitionList?.data?.find(
        (item) => item.code === getValues('requisitionId')
      )?.id;
      setReqID(ReqID);
    }
  }, [watch('requisitionId')]);

  const passDate = watch('passDate');
  const expireDate = watch('expireDate');

  const handleDateChange = useCallback(() => {
    if (new Date(passDate) > new Date(expireDate)) {
      setValue('expireDate', passDate, { shouldDirty: true });
      clearErrors('expireDate');
    }
  }, [passDate, expireDate, setValue, clearErrors]);

  useEffect(() => {
    handleDateChange();
  }, [passDate, handleDateChange]);

  const resetChequeFromDataInformation = () => {
    setValue('bankId', '', { shouldDirty: true });
    setValue('bankBranchId', '', { shouldDirty: true });
    setValue('bankAccountNo', '', { shouldDirty: true });
    setValue('party', '', { shouldDirty: true });
    setValue('chequeNo', '', { shouldDirty: true });
    setValue('chequeType', '', { shouldDirty: true });
    setValue('passDate', '', { shouldDirty: true });
    setValue('expireDate', '', { shouldDirty: true });
  };

  const handleVoucherCategoryChange = (data, field) => {
    if (field?.name === 'voucherCategoryId') {
      //chequeInfo
      resetChequeFromDataInformation();
      setIncludeChequeInfo(false);

      //generalInfo
      setValue('voucherCategoryCode', data?.code || '', { shouldDirty: true });
      setValue('referenceCode', '', { shouldDirty: true });
      setValue('paymentMode', '', { shouldDirty: true });
      setValue('templateId', '', { shouldDirty: true });
      setValue(
        'transactionDetailsGlobals',
        [
          {
            ...journalDetailSingleRow,
            serialNo: 1
          },
          {
            ...journalDetailSingleRow,
            serialNo: 2
          }
        ],
        { shouldDirty: true }
      );
    }
  };

  const handleChequeBox = (ev) => {
    setIncludeChequeInfo(ev?.target?.checked);
  };

  const handleIsIgnore = (ev) => {
    const isChecked = ev?.target?.checked;

    // Set the voucher-level checkbox
    setValue('isIgnore', isChecked, { shouldDirty: true });

    // Batch update all transaction rows to match
    if (transactionDetailsGlobalsList?.length > 0) {
      transactionDetailsGlobalsList.forEach((_, index) => {
        setValue(`transactionDetailsGlobals.${index}.isIgnore`, isChecked, {
          shouldDirty: true
        });
      });
    }
  };

  const rowExcludedFromTax = (data) => {
    // Check if ANY row has isIgnore = true
    const hasAnyChecked = transactionDetailsGlobalsList.some(
      (row) => row?.isIgnore === true
    );

    setValue('isIgnore', hasAnyChecked, { shouldDirty: true });
  };

  //#endregion

  return (
    <div className="p-3">
      <form onSubmit={handleSubmit(submitJournal, onInvalidSubmit)}>
        {commonSections
          ?.filter((field) => {
            if (selectedDocumentType === postingKeyTypesMap.get(3)) {
              return field?.name === 'chequeInfo' || true;
            } else {
              return field?.name !== 'chequeInfo';
            }
          })
          ?.map((section) => (
            <fieldset
              key={section?.name}
              style={{
                padding: '0.25rem',
                marginBottom: '0.25rem'
              }}>
              {section?.name === 'generalInfo' && (
                <VoucherHeaderForm
                  section={section}
                  control={control}
                  errors={errors}
                  yearInfo={yearInfo}
                  selectedDocumentType={selectedDocumentType}
                  handleVoucherCategoryChange={handleVoucherCategoryChange}
                  refOptions={refOptions}
                  setRefOptions={setRefOptions}
                  setValue={setValue}
                />
              )}

              {section?.name === 'currencyInfo' && (
                <CurrencyRateSection
                  section={section}
                  control={control}
                  errors={errors}
                  watch={watch}
                  setValue={setValue}
                  getHelpingText={getHelpingText}
                  handleCurrencyCategory={handleCurrencyCategory}
                />
              )}

              {section?.name === 'templateSelection' && (
                <Accordion>
                  <Accordion.Item
                    eventKey="0"
                    style={{
                      marginBottom: 0,
                      paddingBottom: 0
                    }}>
                    <Accordion.Header
                      style={{
                        lineHeight: '0.8'
                      }}>
                      <span className="fw-bold">Template Selection</span>
                    </Accordion.Header>
                    <Accordion.Body>
                      <Row
                      // className='gy-2 gx-3'
                      >
                        {section?.fields?.map((field) => (
                          <Col
                            key={field?.name}
                            // xs={12}
                            // sm={12}
                            // lg={12}
                            xl={6}
                            xxl={4}>
                            <CommonInputFields
                              control={control}
                              type={field?.type}
                              name={field?.name}
                              label={field?.label}
                              placeholder={field?.placeholder}
                              disabled={field?.disabled}
                              required={field?.required}
                              floatingLabel={field?.floatingLabel}
                              noBottomMargin={true}
                              errors={errors}
                              {...(field?.type === 'searchableDropdown' && {
                                labelKey: field?.dataLabel,
                                valueKey: field?.dataValue,
                                options: field?.options,
                                onChangeHandler: (data) =>
                                  handleTemplateChange(data)
                              })}
                            />
                          </Col>
                        ))}
                      </Row>
                    </Accordion.Body>
                  </Accordion.Item>
                </Accordion>
              )}

              {section?.name === 'journalDetails' && (
                <EntryTable
                  isResponsive={isResponsive}
                  isReady={!!watch('voucherCategoryId') && !!watch('transDate')}
                  control={control}
                  errors={errors}
                  watch={watch}
                  getValues={getValues}
                  setValue={setValue}
                  allGlFiltered={allGlFiltered}
                  getSelectedValueGlName={getSelectedValueGlName}
                  activeOverlay={activeOverlay}
                  setActiveOverlay={setActiveOverlay}
                  centerSetupSection={centerSetupSection}
                  getOptions={getOptions}
                  handleDimensionChange={handleDimensionChange}
                  dimensionDropdownHandler={dimensionDropdownHandler}
                  hasExcludePermission={hasSingleVoucherExcludePermission}
                  rowExcludedFromTax={rowExcludedFromTax}
                  transactionRow={transactionRow}
                  append={append}
                  remove={remove}
                  totalAmounts={totalAmounts}
                  remainingAmounts={remainingAmounts}
                  exRemainingAmounts={exRemainingAmounts}
                  amountInWords={amountInWords}
                  journalDetailSingleRow={journalDetailSingleRow}
                />
              )}

              {section?.name === 'attachmentInfo' && (
                <AttachmentsSection
                  control={control}
                  errors={errors}
                  hasInvoiceId={hasInvoiceId}
                  deletedIds={deletedIds}
                  storeDeletedIds={storeDeletedIds}
                  invoiceEditData={invoiceEditData}
                  reqAttachments={reqAttachments}
                  requisitionListDD={requisitionListDD}
                />
              )}

              {section?.name === 'chequeInfo' && (
                <BankChequeSection
                  section={section}
                  control={control}
                  errors={errors}
                  includeChequeInfo={includeChequeInfo}
                  handleChequeBox={handleChequeBox}
                  passDate={passDate}
                  setValue={setValue}
                />
              )}
            </fieldset>
          ))}

        {hasSingleVoucherExcludePermission && (
          <div className="d-flex align-items-center justify-content-end tiles-card multi-voucher-buttons">
            <input
              type="checkbox"
              className="form-check-input"
              id="val-isIgnore"
              name="val-isIgnore"
              checked={watch('isIgnore')}
              onChange={handleIsIgnore}
            />
            <label
              className="col-form-label px-3 fw-bold text-primary"
              htmlFor="val-isIgnore">
              Exclude From Tax Accounting
            </label>
          </div>
        )}

        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
          {watch('templateId') && (
            <Button
              type="button"
              variant="warning"
              onClick={handleUpdateTemplate}
              disabled={
                templateUpdateInProgress ||
                journalSubmitLoading ||
                attachmentLoading
              }>
              Update Template
            </Button>
          )}

          {!watch('templateId') && (
            <Button
              type="button"
              variant="warning"
              onClick={handleTemplateValidation}
              disabled={
                templateUpdateInProgress ||
                journalSubmitLoading ||
                attachmentLoading ||
                attachmentUpdateLoading ||
                journalUpdateLoading ||
                !isDirty
              }>
              Save Template
            </Button>
          )}

          {
            <Button
              type="button"
              variant="danger"
              onClick={resetForm}
              disabled={
                templateUpdateInProgress ||
                journalSubmitLoading ||
                attachmentLoading ||
                attachmentUpdateLoading ||
                journalUpdateLoading ||
                !isDirty
              }>
              {hasInvoiceId ? 'Reset' : 'Clear'}
            </Button>
          }

          <Button
            type="submit"
            variant="success"
            disabled={
              templateUpdateInProgress ||
              journalSubmitLoading ||
              attachmentLoading ||
              attachmentUpdateLoading ||
              journalUpdateLoading ||
              !isDirty
            }>
            {hasInvoiceId ? 'Update' : 'Submit'}
          </Button>
        </div>
      </form>

      <SearchModal
        show={showModal}
        onClose={handleCloseModal}
        criteria={'c'}
        size={'lg'}
        getItemFromParentGlTable={getItemFromParentGlTable}
        status={true}
        hasScrollAnimation={false}
        customQuery="&isReconGL="
      />

      <CommonModal
        show={saveTempModal}
        // onClose={() => setSaveTempModal(false)}
      >
        <label className="col-4 col-form-label" htmlFor="val-templateName">
          Template Name
          <span className="text-danger">&nbsp;*</span>
        </label>
        <div className="col-12">
          <input
            type="text"
            className="form-control"
            id="val-templateName"
            name="val-templateName"
            placeholder="Enter Template Name"
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
          />
        </div>
        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
          <button
            type="button"
            className="btn btn-danger mt-2"
            onClick={() => {
              if (!watch(`templateId`)) setTempName('');
              setSaveTempModal(false);
            }}
            disabled={templateLoading}>
            Cancel
          </button>

          <Button
            type="button"
            variant="primary"
            className="mt-2"
            onClick={() => {
              watch('templateId')
                ? handleTemplateUpdate()
                : handleTemplateAdd();
            }}
            disabled={templateLoading || !tempName}>
            Save
          </Button>
        </div>
      </CommonModal>
    </div>
  );
};

export default Journals;

