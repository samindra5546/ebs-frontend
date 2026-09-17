import { yupResolver } from '@hookform/resolvers/yup';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { BiInfoCircle } from 'react-icons/bi';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import {
  notifyError,
  notifySuccess
} from '@accounting/utils/customToast';
import { API as ReqAPI } from '../../../requisition/api/endpoints';
import CustomAttachment from '../../../requisition/components/custom/CustomAttachment';
import RequisitionUseGet from '../../../requisition/hooks/useGet';
import { API } from '../../api/endpoints';
import errorMessageHandler from '../../hooks/errorMessageHandler';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
// import formatTransaction from '../../pages/reports/transactionHelper'; // used only by the disabled C.B. display
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  OverlayTrigger,
  Row,
  Table,
  Tooltip
} from 'react-bootstrap';
import copyToClipboard from '../../utilities/AccCopyToClipBoard';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { allowOnlyNumber, handleDecimalInputs } from '../../utils/commonFunc';
import {
  // ChartOfAccounts, // used only by the disabled C.B. display
  postingKeyTypesMap,
  reconGlTypes
} from '../../utils/constants';
import formatDate from '../../utils/formatDate';
import toWords from '../../utils/numberToWordsBD';
import {
  checkForConfirmation,
  escapeHtml,
  toPositiveIntOrNull
} from '../../utils/other-text';
import useLoadingSwal from '../../utils/useLoadingSwal';
import useLoadingToast from '../../utils/useLoadingToast';
import CommonInputFields, { Label } from '../common/CommonInputFields';
import CommonModal from '../common/CommonModal';
import SearchModal from '../common/SearchModal';
import PreviewInvoiceAttachments from '../invoice/PreviewInvoiceAttachments';
import OverlayInput from './Helpers365/OverlayInput';
import { singleVoucherValidation } from './Helpers365/SingleVoucherValidation';

import useCompanyDimensions from '../DynamicDimensions/useCompanyDimensions';
import useDimensionOptions from '../DynamicDimensions/useDimensionOptions';
import {
  buildDimensionItem,
  initialValues,
  journalDetailSingleRow,
  reverseDimensionItem
} from './Helpers365/initialConfiguration';

import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { getActiveBranch } from '../../../utilities/localStorage';
import useAccessPermission from '../../hooks/useAccessPermission';
import { dateFormatter } from '../../utilities/acc_dateFormatter';
import {
  fnMaxValueDate,
  fnMinValueDate
} from './Helpers365/VoucherCommonFunction';
import styles from './Journals.module.css';

// Wires the copy-icon click inside the post-submit Swal success dialog.
// Extracted to module scope to avoid deep function nesting inside the
// usePost -> setTimeout -> didOpen chain.
const attachSwalCopyButtonHandler = (docNo) => {
  document.getElementById('swal-copy-btn')?.addEventListener('click', () => {
    copyToClipboard(String(docNo));
  });
};

// Recon-GL SCB dropdown depends on which party type the row is linked to.
const getReconGlDropdownUrl = (item) => {
  if (item.supplierId) {
    return `${API.SUPPLIER_DD}?reconGlId=${item.reconGlId}&hasReconGL=true&active=true`;
  }
  if (item.customerId) {
    return `${API.CUSTOMER_DD}?reconGlId=${item.reconGlId}&hasReconGL=true&active=true`;
  }
  if (item.bankAccountId) {
    return `${API.DROPDOWN_ACCOUNT}?reconGlId=${item.reconGlId}`;
  }
  return null;
};

// Shares one fetch per URL across all rows in the same fetchAccountDetails call.
const fetchCachedSCBDropdown = async (url, cache) => {
  if (cache.has(url)) return cache.get(url);

  try {
    const response = await accountingAxiosInstance.get(url);
    const savedSCBDropdown = response?.data?.data ?? [];
    cache.set(url, savedSCBDropdown);
    return savedSCBDropdown;
  } catch (err) {
    console.error(`Failed to fetch SCB dropdown for ${url}`, err);
    return [];
  }
};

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

  const [deletedIds, setDeletedIds] = useState(['']);
  const [reqID, setReqID] = useState('');
  const [reqAttachments, setReqAttachments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [saveTempModal, setSaveTempModal] = useState(false);
  const [allGlFiltered, setAllGlFiltered] = useState([]);
  const [modalName, setModalName] = useState('');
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
  const [reqUrl, setReqUrl] = useState(null);

  const { data: { data: scbDropdownRaw } = {} } = useGET(
    reqUrl,
    null,
    !!reqUrl
  );

  const scbDropdownRawMapped = scbDropdownRaw?.map((i) => ({
    name: i?.code ? `${i?.name} (${i?.code})` : i?.name,
    code: i?.code,
    id: i?.id
  }));

  const scbDropdown = reqUrl ? scbDropdownRawMapped : [];
  const [currentIndex, setCurrentIndex] = useState(null);

  const { data: documentTypeList } = useGET(API.DOCUMENT_TYPES_DD, {
    typeId: currentPostingKeyCategoryId
  });

  const { dimensionFields } = useCompanyDimensions();
  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isDirty },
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
              ...reverseDimensionItem(item?.dimensionItem),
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

  useEffect(() => {
    if (!scbDropdown) return;

    const currentOptions = getValues(`${currentIndex}.scbDropdown`) || [];
    // Only update if changed
    if (JSON.stringify(currentOptions) !== JSON.stringify(scbDropdown)) {
      setValue(`${currentIndex}.scbDropdown`, scbDropdown, {
        shouldDirty: true
      });
    }
  }, [scbDropdown, currentIndex, setValue, getValues]);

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

  useEffect(() => {
    if (!hasInvoiceId || !dimensionFields?.length) return;

    const rows = getValues('transactionDetailsGlobals') || [];
    rows.forEach((row) => {
      dimensionFields.forEach((dim) => {
        if (!dim?.parentId) return;
        const parentValue = row?.[`dimension_${dim?.parentId}`];
        if (parentValue) ensureOptions(dim?.id, parentValue);
      });
    });
  }, [hasInvoiceId, invoiceEditData, dimensionFields]);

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

  // -------------------- All Dropdowns --------------------
  const canFetchGL = !!watch('transDate') && !!watch('voucherCategoryId');

  const {
    data: { data: allGL } = {},
    isSuccess: coaLoaded,
    isError: glLoadFailed,
    error: glLoadError
  } = useGET(
    `${API.GetGlForVoucherEntry}?transDate=${formatDate(
      watch('transDate')
    )}&voucherTypeId=${watch('voucherCategoryId')}`,
    null,
    canFetchGL
  ) ?? {};

  useEffect(() => {
    const temp = allGL?.map((item) => ({ ...item }));
    setAllGlFiltered(temp);
  }, [coaLoaded]);

  useEffect(() => {
    if (glLoadFailed) {
      notifyError(
        glLoadError?.message || 'Failed to load GL accounts for voucher entry'
      );
    }
  }, [glLoadFailed, glLoadError]);

  const isBankPath =
    selectedDocumentType === postingKeyTypesMap.get(3) && includeChequeInfo;

  const { data: { data: rateTypeOptions = [] } = {} } = useGET(
    `${API.GetDropdownForRateTypes}`
  );

  //bank dropdown
  const { data: bankDropOptions } = useGET(API.DROPDOWN_BANK, null, isBankPath);

  //branch dropdown
  const branchURL = watch('bankId')
    ? `${API.DROPDOWN_BANK_BRANCH}?bankId=${watch('bankId')}`
    : `${API.DROPDOWN_BANK_BRANCH}`;

  const { data: branchDropOptions } = useGET(
    branchURL,
    null,
    isBankPath && !!watch('bankId')
  );

  const selectedTransactionDate = watch('transDate');
  // const prevTransDateRef = useRef(selectedTransactionDate);
  const isResettingRef = useRef(false);

  const initialRatesRef = useRef({
    rateType: invoiceEditData?.rateInformation?.rateType || null,
    isRateModified: !!invoiceEditData?.rateInformation?.isRateModified,
    usdToTargetRate: invoiceEditData?.rateInformation?.usdToTargetRate || null,
    usdToBDTRate: invoiceEditData?.rateInformation?.usdToBDTRate || null
  });

  const { data: { data: conversionRate } = {} } = useGET(
    `${API.GetConversionRate}?ConversionDate=${formatDate(selectedTransactionDate)}&CurrencyId=${activeBranch?.currencyId}`,
    null,
    !!selectedTransactionDate && !!activeBranch?.currencyId,
    true
  );

  const isRateLoaded = !!conversionRate?.length > 0;
  const isRateTypeSelected = watch('rateType');

  // Update initialRatesRef when invoiceEditData changes
  useEffect(() => {
    if (hasInvoiceId && invoiceEditData && isRateLoaded) {
      initialRatesRef.current = {
        rateType: invoiceEditData?.rateInformation?.rateType || null,
        isRateModified: !!invoiceEditData?.rateInformation?.isRateModified,
        usdToTargetRate:
          invoiceEditData?.rateInformation?.usdToTargetRate || null,
        usdToBDTRate: invoiceEditData?.rateInformation?.usdToBDTRate || null
      };
    }
  }, [hasInvoiceId, invoiceEditData, isRateLoaded]);

  // useEffect(() => {
  //   if (!isRateLoaded) return;

  //   if (isResettingRef.current) {
  //     isResettingRef.current = false;
  //     prevTransDateRef.current = selectedTransactionDate;
  //     return;
  //   }

  //   const prevTransDate = prevTransDateRef.current;
  //   if (hasInvoiceId && prevTransDate === selectedTransactionDate) return;

  //   // const { currencyCode, toUSD, toBDT } = conversionRate[0];
  //   // setValue('toUSD', toUSD ?? 0, { shouldDirty: true });
  //   // setValue('toBDT', toBDT ?? 0, { shouldDirty: true });

  //   prevTransDateRef.current = selectedTransactionDate;
  // }, [conversionRate, setValue, selectedTransactionDate, hasInvoiceId]);

  //template
  const { data: templateDropOptions, refetch: refetchTemplateDD } = useGET(
    `${API.DropDownListAccountingTemplate}?voucherCategoryId=${watch('voucherCategoryId')}`,
    null,
    !!watch('voucherCategoryId'),
    true
  );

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
    isEnable: Boolean(reqID)
  });

  // #endregion

  // -------------------- Helper Functions --------------------
  // #region
  const files = useWatch({ control, name: 'files' });

  const resetForm = async () => {
    const goAhead = await checkForConfirmation({
      msg: 'You are going to clear all your entries, the form will be empty.',
      isWarning: true
    });
    if (!goAhead) return;

    setActiveOverlay(null);
    // setTemplateId(null);
    setReqAttachments([]);
    setTempName('');

    isResettingRef.current = true;

    if (hasInvoiceId) {
      reset();
      // Restore initial saved rates after reset to prevent API overwrite
      if (initialRatesRef.current) {
        setValue('rateType', initialRatesRef.current.rateType);
        setValue('isRateModified', initialRatesRef.current.isRateModified);
        setValue('usdToTargetRate', initialRatesRef.current.usdToTargetRate);
        setValue('usdToBDTRate', initialRatesRef.current.usdToBDTRate);
      }
      setShouldResetForm((prev) => !prev);
    } else {
      reset({
        ...initialValues
      });
    }
  };

  const cleanForm = async (isEdit = false) => {
    await resetInvoiceEditData(isEdit);
    // setTemplateId(null);
    setReqAttachments([]);
    setTempName('');
    reset({ ...initialValues });
  };

  const totalAmounts = () => {
    let totalDrAmount = 0;
    let totalCrAmount = 0;

    let exTotalDrAmount = 0;
    let exTotalCrAmount = 0;

    transactionDetailsGlobalsList?.forEach((item) => {
      const drAmount = parseFloat(item?.drAmount) || 0;
      const crAmount = parseFloat(item?.crAmount) || 0;

      // Total amounts (all rows)
      if (!isNaN(drAmount)) totalDrAmount += drAmount;
      if (!isNaN(crAmount)) totalCrAmount += crAmount;

      // Excluded totals (excluding rows where isIgnore === true)
      if (item?.isIgnore) {
        if (!isNaN(drAmount)) exTotalDrAmount += drAmount;
        if (!isNaN(crAmount)) exTotalCrAmount += crAmount;
      }
    });

    return {
      totalDrAmount: parseFloat(totalDrAmount.toFixed(2)),
      totalCrAmount: parseFloat(totalCrAmount.toFixed(2)),

      exTotalDrAmount: parseFloat(exTotalDrAmount.toFixed(2)),
      exTotalCrAmount: parseFloat(exTotalCrAmount.toFixed(2))
    };
  };

  // Helper for remaining amount calculation
  const calculateRemainingAmounts = (drAmount, crAmount) => {
    const diff = drAmount - crAmount;

    if (diff === 0) {
      return { remainingCrAmount: '0.00', remainingDrAmount: '0.00' };
    } else if (diff > 0) {
      return { remainingCrAmount: diff.toFixed(2), remainingDrAmount: '0.00' };
    } else {
      return {
        remainingCrAmount: '0.00',
        remainingDrAmount: Math.abs(diff).toFixed(2)
      };
    }
  };

  const remainingAmounts = () =>
    calculateRemainingAmounts(
      totalAmounts().totalDrAmount,
      totalAmounts().totalCrAmount
    );

  const exRemainingAmounts = () =>
    calculateRemainingAmounts(
      totalAmounts().exTotalDrAmount,
      totalAmounts().exTotalCrAmount
    );

  const amountInWords = () => {
    const totals = totalAmounts();
    if (totals.totalDrAmount === totals.totalCrAmount) {
      return toWords.convert(
        Math.max(totals.totalDrAmount, totals.totalCrAmount)
      );
    }
    return '';
  };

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

  const prepareData = (formData) => {
    const data = formData;
    const detailsArr = data?.transactionDetailsGlobals?.map((row) => {
      if (row?.isReconGL) {
        const scbID = row?.scbId;
        const updatedRow = { ...row, chartofAccountId: null };

        const fieldMap = {
          [reconGlTypes.Vendor]: 'supplierId',
          [reconGlTypes.Customer]: 'customerId',
          [reconGlTypes.Bank]: 'bankAccountId'
        };

        const targetField = fieldMap[row.reconGlFor];
        if (targetField) {
          updatedRow[targetField] = scbID;
        }

        return updatedRow;
      }

      return {
        ...row,
        reconGlId: null
      };
    });

    return { ...data, accountingTemplateDetails: detailsArr };
  };

  const checkCrDrAmount = ({ drAmount, crAmount }) => {
    const _drAmount = parseFloat(drAmount);
    const _crAmount = parseFloat(crAmount);

    if (_drAmount > 0) return parseFloat(drAmount);
    else if (_crAmount > 0) return -crAmount;
    else return null;
  };

  const value = watch([
    'bankId',
    'bankBranchId',
    'bankAccountNo',
    'party',
    'chequeNo',
    'chequeType',
    'passDate',
    'expireDate'
  ]);

  const keys = [
    'bankId',
    'bankBranchId',
    'bankAccountNo',
    'party',
    'chequeNo',
    'chequeType',
    'passDate',
    'expireDate'
  ];

  const bankInfo = keys.reduce((acc, key, index) => {
    acc[key] = value[index] ?? null;
    return acc;
  }, {});

  const bankInfoPayload = {
    ...bankInfo,
    id: invoiceEditData?.bankCheque?.id,
    chequeType: parseInt(bankInfo?.chequeType),
    passDate: formatDate(bankInfo?.passDate),
    expireDate: formatDate(bankInfo?.expireDate)
  };

  // attachment upload mutation
  const { mutateAsync: attachmentMutation, isLoading: attachmentLoading } =
    usePost(
      API.create_voucher_attachment__url,
      (msg) => {
        notifySuccess(msg);
      },
      errorMessageHandler,
      true
    );

  //update attachment upload mutation
  const {
    mutateAsync: attachmentUpdateMutation,
    isLoading: attachmentUpdateLoading
  } = usePost(
    API.update_voucher_attachment__url,
    (msg) => {
      notifySuccess(msg);
      invoiceDataRefetch();
      setDeletedIds([]);
    },
    errorMessageHandler,
    true
  );

  // create journal transaction
  const { mutate: journalSubmitMutation, isLoading: journalSubmitLoading } =
    usePost(
      'api/Transaction/ModuleWiseTransactionAdd',
      async (msg, res) => {
        setValue('submit-txno', res?.documentNumber || '', {
          shouldDirty: true
        });

        const docNo = res?.documentNumber ?? '-0-';
        setTimeout(() => {
          Swal.fire({
            title: msg,
            html: `<p>Voucher No: ${escapeHtml(docNo)} <i id="swal-copy-btn" class="fa-solid fa-copy" style="cursor:pointer" title="Copy"></i></p>`,
            icon: 'success',
            didOpen: () => attachSwalCopyButtonHandler(docNo)
          });
        }, 100);

        if (res?.documentNumber && files?.length > 0) {
          const formData = new FormData();
          for (let i = 0; i < files?.length; i++) {
            formData.append('Files', files[i]);
          }
          formData.append('TransactionNo', String(res.documentNumber));

          await attachmentMutation(formData);
        }

        cleanForm();
      },
      errorMessageHandler
    );

  // update journal transaction
  const { mutate: journalUpdateMutation, isLoading: journalUpdateLoading } =
    usePost(
      API.ModuleWiseTransactionUpdate,
      async (msg, res) => {
        setValue('submit-txno', res?.documentNumber || '', {
          shouldDirty: true
        });

        const docNo = res?.documentNumber ?? '-0-';
        setTimeout(() => {
          Swal.fire({
            title: msg,
            html: `<p>Voucher No: ${escapeHtml(docNo)} <i id="swal-copy-btn" class="fa-solid fa-copy" style="cursor:pointer" title="Copy"></i></p>`,
            icon: 'success',
            didOpen: () => attachSwalCopyButtonHandler(docNo)
          });
        }, 100);

        if (
          res?.documentNumber &&
          (files?.length > 0 || _deletedIds?.length > 0)
        ) {
          const formData = new FormData();
          for (let i = 0; i < files?.length; i++) {
            formData.append('Files', files?.[i]);
          }
          for (let i = 0; i < _deletedIds?.length; i++) {
            formData.append('DeletedId', String(_deletedIds[i]));
          }
          formData.append('TransactionNo', String(res?.documentNumber));
          await attachmentUpdateMutation(formData);
        }

        cleanForm(true);
      },
      errorMessageHandler
    );

  useLoadingSwal(journalSubmitLoading);
  useLoadingSwal(journalUpdateLoading, 'Saving updates...');
  useLoadingToast(attachmentLoading, 'Uploading Attachments...');
  useLoadingToast(attachmentUpdateLoading, 'Updating Attachments...');

  const checkAccountNames = (data) => {
    const missingNames = [];

    data?.transactionDetailsGlobals?.forEach((details, index) => {
      if (details?.accName == null) {
        missingNames.push(index + 1);
      }
    });

    if (missingNames.length > 0) {
      const message = `Select a valid Account at row(s): ${missingNames.join(', ')}`;
      toast.error(message);
      return false;
    }

    return true;
  };

  const onInvalidSubmit = (formErrors) => {
    if (!getValues('voucherCategoryId')) return;

    const txErrors = formErrors?.transactionDetailsGlobals;
    if (!Array.isArray(txErrors)) return;

    // Find the first transaction row with airportId or posId errors
    const firstErrorIndex = txErrors.findIndex(
      (row) => row?.airportId || row?.posId
    );

    if (firstErrorIndex >= 0) {
      setActiveOverlay({
        rowIndex: firstErrorIndex,
        colIndex: firstErrorIndex,
        voucherIndex: firstErrorIndex
      });
    }
  };

  const submitJournal = async (data) => {
    function submitHandler(data) {
      if (!checkAccountNames(data)) return;
      const total = totalAmounts();

      //over-all amount
      if (total?.totalDrAmount <= 0 || total?.totalCrAmount <= 0) {
        toast.error('Total of Dr. or Cr. amount must be greater than zero');
        return;
      }
      if (total?.totalDrAmount !== total?.totalCrAmount) {
        toast.error('Error! Dr and Cr amount must be equal.');
        return;
      }

      //excluded amount
      if (total?.exTotalDrAmount !== total?.exTotalCrAmount) {
        toast.error('Error! Excluded Dr and Cr amount must be equal.');
        return;
      }

      const payload = {
        id: invoiceEditData?.id,
        transDate: formatDate(data?.transDate),
        isIgnore: data?.isIgnore ?? false,

        genParticular: data?.genParticular,
        purchaseOrderNumber: data?.purchaseOrderNumber,
        voucherCategoryId: data?.voucherCategoryId,

        requisitionNo: data?.requisitionId || null,
        paymentMode: data?.paymentMode || null,
        referenceCode: data?.referenceCode || null,

        usdToBDTRate: parseFloat(data?.usdToBDTRate),
        usdToTargetRate: parseFloat(data?.usdToTargetRate),
        rateType: toPositiveIntOrNull(data?.rateType),
        isRateModified: !!data?.isRateModified,

        moduleWiseTransactionDetails: data?.transactionDetailsGlobals?.map(
          (details) => {
            return {
              serialNo: details?.serialNo,
              isIgnore: details?.isIgnore,
              chartofAccountId: !details.isReconGL
                ? details.chartofAccountId
                : null,
              customerId:
                details.reconGlFor === reconGlTypes.Customer
                  ? details.scbId
                  : null,
              supplierId:
                details.reconGlFor === reconGlTypes.Vendor
                  ? details.scbId
                  : null,
              bankAccountId:
                details.reconGlFor === reconGlTypes.Bank ? details.scbId : null,

              reconGlId: details?.reconGlId || null,

              drCrAmount: checkCrDrAmount({
                drAmount: details?.drAmount,
                crAmount: details?.crAmount
              }),
              accountParticular: details?.accParticular,

              // businessCenterId: details.businessCenterId || null,
              // financialCenterId: details?.financialCenterId || null,
              // profitCenterId: details?.profitCenterId || null,

              departmentSetupId: null,
              airportId: null,
              posId: null,

              dimensionItem: buildDimensionItem(details)
            };
          }
        ),
        bankCheque: isBankPath
          ? {
              ...bankInfoPayload,
              chequeAmount: parseFloat(totalAmounts().totalCrAmount) || 0
            }
          : null
      };

      const { bankCheque, ...rest } = payload;
      const formattedPayload = includeChequeInfo ? payload : rest;

      // console.log(formattedPayload);

      if (hasInvoiceId) return journalUpdateMutation(formattedPayload);
      else return journalSubmitMutation(formattedPayload);
    }

    // ------------------ checker mechanisms --------------------
    setActiveOverlay(null);
    const noFilesUploaded = !files?.length;
    const noVoucherAttachments = !invoiceEditData?.voucherAttachments?.length;
    if (
      (!hasInvoiceId && noFilesUploaded) ||
      (hasInvoiceId && noVoucherAttachments && noFilesUploaded)
    ) {
      if (
        await checkForConfirmation({
          msg: 'You want to proceed without any attachment?',
          isWarning: true
        })
      ) {
        return submitHandler(data);
      }
    } else return submitHandler(data);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const storeDeletedIds = (newDeletId) => {
    setDeletedIds((prevState) => {
      if (prevState?.includes(newDeletId)) {
        return [...prevState];
      } else {
        return [...prevState, newDeletId];
      }
    });
  };

  const _deletedIds = deletedIds?.filter((id) => id !== '');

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

  const targetRate = useWatch({ control, name: 'usdToTargetRate' });
  const bdtRate = useWatch({ control, name: 'usdToBDTRate' });

  //setting usdToBDTRate
  useEffect(() => {
    if (isActiveBranchCurrencyBDT && targetRate > 0) {
      setValue('usdToBDTRate', targetRate);
    }
  }, [targetRate, isActiveBranchCurrencyBDT, setValue]);

  //setting targetToBdt
  useEffect(() => {
    if (bdtRate > 0 && targetRate > 0) {
      const calculated = (bdtRate / targetRate).toFixed(4);
      setValue('targetToBdt', calculated);
    } else setValue('targetToBdt', null);
  }, [targetRate, bdtRate, setValue]);

  const resetCurrencyFields = () => {
    setValue('rateType', null);
    setValue('usdToTargetRate', null);
    setValue('usdToBDTRate', null);
    setValue('targetToBdt', null);
    setValue('isRateModified', false);
  };

  //resetting all currency field on selectedTransactionDate change
  useEffect(() => {
    if (
      hasInvoiceId &&
      formatDate(invoiceEditData?.transDate) === selectedTransactionDate
    )
      return;
    resetCurrencyFields();
  }, [selectedTransactionDate]);

  // const [conversionRateState, setConversionRateState] = useState([]);

  const handleCurrencyCategory = (selected) => {
    if (!isRateLoaded) return;

    const isBank = selected?.name?.toLowerCase() === 'bank';
    const targetKey = isBank ? 'usdToTargetRateBank' : 'usdToTargetRateIATA';

    const branchCurrency = activeBranch?.currencyCode?.toLowerCase();

    let usdToBdtRate;
    let usdToTargetRate;

    for (const rate of conversionRate || []) {
      const code = rate?.currencyCode?.toLowerCase();

      if (code === 'bdt') {
        usdToBdtRate = rate?.[targetKey];
      }

      if (code === branchCurrency) {
        usdToTargetRate = rate?.[targetKey];
      }

      if (usdToBdtRate && usdToTargetRate) break;
    }

    setValue('usdToBDTRate', usdToBdtRate);
    setValue('usdToTargetRate', usdToTargetRate);

    const bdt = parseFloat(usdToBdtRate);
    const target = parseFloat(usdToTargetRate);

    setValue(
      'targetToBdt',
      bdt > 0 && target > 0 ? (bdt / target).toFixed(4) : ''
    );
  };

  const clearDimensionChildren = (parentId, fieldKey) => {
    const children = dimensionFields?.filter((d) => d?.parentId === parentId);

    children?.forEach((child) => {
      setValue(`${fieldKey}dimension_${child?.id}`, null);
      setValue(`${fieldKey}dimension_${child?.id}_name`, null);

      clearDimensionChildren(child?.id, fieldKey);
    });
  };

  const dimensionDropdownHandler = (selectedItem, formField, fieldKey) => {
    const { name = '' } = selectedItem ?? {};
    const { displayFieldNameKey = null } = formField ?? {};

    if (displayFieldNameKey)
      setValue(`${fieldKey}${displayFieldNameKey}`, name);
    clearDimensionChildren(formField?.id, fieldKey);
  };

  const handleDimensionChange = async (dimension, value) => {
    if (!value?.id) return;

    const children = dimensionFields?.filter(
      (d) => d?.parentId === dimension?.id
    );

    await Promise.all(
      children?.map((child) => ensureOptions(child?.id, value?.id))
    );
  };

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

  const getSelectedValueGlName = (obj, index) => {
    if (!obj) {
      if (getValues(`${index}.accountNo`)) return;
      setValue(`${index}.accName`, '', { shouldDirty: true });
      setValue(`${index}.chartofAccountId`, '', { shouldDirty: true });
      setValue(`${index}.currentBalance`, '', { shouldDirty: true });
      setValue(`${index}.currentAccTypeId`, '', { shouldDirty: true });
      setValue(`${index}.isReconGL`, false, { shouldDirty: true });
      setValue(`${index}.reconGlFor`, '', { shouldDirty: true });
      setValue(`${index}.scbId`, null, { shouldDirty: true });
      return;
    }

    setValue(`${index}.accountNo`, obj?.accountNo || '', { shouldDirty: true });
    setValue(`${index}.accName`, obj?.accName || '', { shouldDirty: true });
    setValue(`${index}.chartofAccountId`, obj?.chartOfAccountId || '', {
      shouldDirty: true
    });

    // setValue(`${index}.currentBalance`, obj?.currentBalance || '', {
    //   shouldDirty: true
    // });
    // setValue(`${index}.currentAccTypeId`, obj?.accTypeId || '', {
    //   shouldDirty: true
    // });
    if (obj.isReconGL) {
      setValue(`${index}.reconGlId`, obj?.chartOfAccountId || '', {
        shouldDirty: true
      });
      setValue(`${index}.isReconGL`, true, { shouldDirty: true });
      setValue(`${index}.reconGlFor`, obj?.reconGLFor, { shouldDirty: true });
      let url = null;
      if (obj.reconGLFor === reconGlTypes.Vendor) {
        url = `${API.SUPPLIER_DD}?reconGlId=${obj.chartOfAccountId}&hasReconGL=true&active=true`;
      } else if (obj.reconGLFor === reconGlTypes.Customer) {
        url = `${API.CUSTOMER_DD}?reconGlId=${obj.chartOfAccountId}&hasReconGL=true&active=true`;
      } else if (obj.reconGLFor === reconGlTypes.Bank) {
        url = `${API.DROPDOWN_ACCOUNT}?reconGlId=${obj.chartOfAccountId}`;
      }
      setReqUrl(url);
    } else {
      setReqUrl(null);
    }
    setCurrentIndex(index);
  };

  const getItemFromParentGlTable = (item) => {
    const accountExists = allGlFiltered.some(
      (account) => account.accountNo === item.accountNo
    );

    if (!accountExists) {
      if (allGlFiltered?.length > 0) {
        const keys = Object.keys(allGlFiltered[0]);
        const newAccountConsistent = keys.reduce((acc, key) => {
          acc[key] = item[key] !== undefined ? item[key] : '';
          return acc;
        }, {});

        setAllGlFiltered([...allGlFiltered, newAccountConsistent]);
      } else {
        setAllGlFiltered([item]);
      }
    }

    setValue(`${modalName}.accountNo`, item?.accountNo || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.accName`, item?.accName || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.chartofAccountId`, item?.id || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.currentBalance`, item?.currentBalance || '', {
      shouldDirty: true
    });
    setValue(`${modalName}.currentAccTypeId`, item?.accTypeId || '', {
      shouldDirty: true
    });

    clearErrors([`${modalName}.accountNo`, `${modalName}.accName`]);
  };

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

  const fetchTemplateData = async (id) => {
    if (!id) return;

    try {
      const response = await accountingAxiosInstance.get(
        `${API.GetAccountingTemplateById}Id=${id}`
      );
      const savedTemplateData = response?.data?.data;

      const rawDetails = savedTemplateData?.accountingTemplateDetails || [];

      // Transform template details with basic fields (SCB dropdown will be fetched separately)
      const transformDetails = rawDetails.map((item, index) => {
        const amount = parseFloat(item?.drCrAmount) || 0;
        const accountNo =
          item.reconGlName && item.reconGlNo ? item.reconGlNo : item?.accountNo;
        const accName =
          item.reconGlName && item.reconGlNo ? item.reconGlName : item?.accName;
        const chartofAccountId =
          item.reconGlName && item.reconGlNo
            ? item?.reconGlId
            : item?.chartofAccountId;
        const scbId =
          item?.supplierId ?? item?.customerId ?? item?.bankAccountId ?? null;

        return {
          ...item,
          type: item?.postingKeyType,
          serialNo: index + 1,
          accountNo,
          accName,
          chartofAccountId,
          scbId,
          scbDropdown: [],
          postingKeyId: item?.postingKeyId,
          reconGlId: item?.reconGlId,

          accParticular: item?.accParticular,
          currentAccTypeId: item?.currentAccTypeId,

          isDebit: item?.isDebit,
          drAmount: amount > 0 ? amount : '',
          crAmount: amount < 0 ? Math.abs(amount) : ''
        };
      });

      replace(
        transformDetails.map((item, index) => ({
          ...journalDetailSingleRow,
          ...item,
          serialNo: index + 1
        }))
      );

      // Set top-level fields
      setValue('templateId', id, { shouldDirty: true });
      // setValue('currencyInformationId', 1, { shouldDirty: true });
      setValue('genParticular', savedTemplateData?.genParticular || '', {
        shouldDirty: true
      });

      // Fetch and populate SCB dropdowns for each row
      await fetchAccountDetails({
        moduleWiseTransactionDetails: getValues('transactionDetailsGlobals')
      });
    } catch (error) {
      console.error('Error fetching template data from API', error);
      throw new Error('Error fetching template data from API');
    }
  };

  const fetchAccountDetails = async (invoiceEditData) => {
    if (!invoiceEditData?.moduleWiseTransactionDetails?.length) return;
    const cache = new Map();

    for (const [
      index,
      item
    ] of invoiceEditData.moduleWiseTransactionDetails.entries()) {
      if (!item?.reconGlId) continue;

      const url = getReconGlDropdownUrl(item);
      if (!url) continue;

      const savedSCBDropdown = await fetchCachedSCBDropdown(url, cache);

      // Set SCB dropdown for the specific row without replacing the whole array
      setValue(
        `transactionDetailsGlobals.${index}.scbDropdown`,
        savedSCBDropdown,
        { shouldDirty: true }
      );
    }
  };

  const handleTemplateChange = async (data) => {
    await fetchTemplateData(data?.id);
    setTempName(data?.name);
  };

  const onTemplateAddSuccess = (message, respData) => {
    notifySuccess(message);
    setSaveTempModal(false);
    // setTempName('');
    setValue('templateId', respData?.id, { shouldDirty: true });
    refetchTemplateDD();
  };

  const { mutate: saveTemplate, isLoading: templateLoading } = usePost(
    API.AddAccountingTemplate,
    onTemplateAddSuccess
  );

  const { mutate: updateTemplate, isLoading: templateUpdateInProgress } =
    usePut(API.UpdateAccountingTemplate, onTemplateAddSuccess);

  const handleTemplateValidation = async () => {
    const isValid = await trigger();
    if (!isValid) return;
    setSaveTempModal(true);
  };

  const handleTemplateAdd = () => {
    let toSubmit = prepareData(getValues());
    toSubmit = { ...toSubmit, templateName: tempName };

    const {
      templateName,
      genParticular,
      voucherCategoryId,
      accountingTemplateDetails
    } = toSubmit;

    const detailsArr = accountingTemplateDetails?.map(
      ({
        chartofAccountId,
        postingKeyId,
        reconGlId,
        customerId,
        supplierId,
        bankAccountId,
        serialNo,
        accParticular,
        drAmount,
        crAmount
      }) => ({
        chartofAccountId: chartofAccountId || null,
        postingKeyId: postingKeyId || null,
        reconGlId: reconGlId || null,
        customerId: customerId || null,
        supplierId: supplierId || null,
        bankAccountId: bankAccountId || null,
        serialNo,
        accParticular,
        drCrAmount: checkCrDrAmount({ drAmount, crAmount })
      })
    );

    const formData = {
      templateName,
      genParticular,
      voucherCategoryId: voucherCategoryId || null,
      accountingTemplateDetails: detailsArr
    };
    saveTemplate(formData);
  };

  const handleTemplateUpdate = async () => {
    let toSubmit = prepareData(getValues());
    toSubmit = {
      ...toSubmit,
      id: toSubmit?.templateId,
      templateName: tempName
    };

    const {
      id,
      templateName,
      genParticular,
      voucherCategoryId,
      accountingTemplateDetails
    } = toSubmit;
    const detailsArr = accountingTemplateDetails?.map(
      ({
        chartofAccountId,
        postingKeyId,
        reconGlId,
        customerId,
        supplierId,
        bankAccountId,
        serialNo,
        accParticular,

        drAmount,
        crAmount
      }) => ({
        chartofAccountId: chartofAccountId || null,
        postingKeyId: postingKeyId || null,
        reconGlId: reconGlId || null,
        customerId: customerId || null,
        supplierId: supplierId || null,
        bankAccountId: bankAccountId || null,
        serialNo,
        accParticular,
        drCrAmount: checkCrDrAmount({ drAmount, crAmount })
      })
    );

    const formData = {
      templateName,
      genParticular,
      id: id || null,
      voucherCategoryId: voucherCategoryId || null,
      accountingTemplateDetails: detailsArr
    };

    updateTemplate(formData);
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

  const rowExcludedFromTax = () => {
    const currentRows = getValues('transactionDetailsGlobals');
    const allChecked =
      currentRows?.every((row) => row?.isIgnore === true) ?? false;
    setValue('isIgnore', allChecked, { shouldDirty: true });
  };

  //#endregion

  const getHelpingText = (field) => {
    if (!isRateLoaded) return;

    const isBDTField = field?.name === 'usdToBDTRate';

    let foundObj;

    if (isBDTField) {
      foundObj = conversionRate?.find(
        (item) => item?.currencyCode?.toLowerCase() === 'bdt'
      );
    } else {
      foundObj = conversionRate?.find(
        (item) => item?.currencyCode?.toLowerCase() !== 'bdt'
      );

      if (!foundObj) {
        foundObj = conversionRate?.find(
          (item) => item?.currencyCode?.toLowerCase() === 'bdt'
        );
      }
    }

    return foundObj?.isFallbackRate
      ? `Available rate from ${dateFormatter(foundObj?.conversionDate)}`
      : null;
  };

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
                <div
                  className="grid gap-3"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))'
                  }}>
                  {section?.fields
                    ?.filter((field) => {
                      if (selectedDocumentType === postingKeyTypesMap.get(3)) {
                        // Show paymentMode, referenceCode, and common fields for KZ
                        return (
                          field?.name === 'paymentMode' ||
                          !['purchaseOrderNumber'].includes(field?.name)
                        );
                      } else if (
                        selectedDocumentType === postingKeyTypesMap.get(2) ||
                        selectedDocumentType === postingKeyTypesMap.get(1)
                      ) {
                        // Show purchaseOrderNumber and common fields for KA or KR
                        return (
                          field?.name === 'purchaseOrderNumber' ||
                          !['paymentMode'].includes(field?.name)
                        );
                      } else {
                        // Show only common fields for other document types
                        return !['paymentMode', 'purchaseOrderNumber'].includes(
                          field?.name
                        );
                      }
                    })
                    ?.map((field) => (
                      <div key={field?.name}>
                        <CommonInputFields
                          errors={errors}
                          control={control}
                          type={field?.type}
                          name={field?.name}
                          label={field?.label}
                          placeholder={field?.placeholder}
                          disabled={field?.disabled}
                          {...(field?.name === 'transDate' && {
                            weekEnds: !yearInfo?.data?.weekendTransAllowed
                              ? yearInfo?.data?.weekends
                              : '',
                            canEdit: true, // allow keyboard input
                            holidays: !yearInfo?.data?.holidayTransAllowed
                              ? yearInfo?.data?.holidays
                              : '',
                            min: fnMinValueDate(yearInfo?.data),
                            max: fnMaxValueDate(
                              yearInfo?.data?.activeYearToDate
                            )
                          })}
                          required={field?.required}
                          floatingLabel={field?.floatingLabel}
                          noBottomMargin={true}
                          // noBottomMargin={field?.noBottomMargin}
                          {...(field?.type === 'dropdown' && {
                            dataLabel: field?.dataLabel,
                            dataValue: field?.dataValue,
                            options: field?.options
                          })}
                          {...(field?.type === 'searchableDropdown' && {
                            labelKey: field?.dataLabel,
                            valueKey: field?.dataValue,
                            options: field?.options,
                            isClearable: field.isClearable,
                            readOnly: field?.disabled,
                            onChangeHandler: (data) =>
                              handleVoucherCategoryChange(data, field)
                          })}
                          {...(field?.type ===
                            'creatableSearchableDropdown' && {
                            options: refOptions,
                            // onChangeHandler: (data) => {
                            //   return;
                            // },
                            onCreateOption: (data) => {
                              const newOption = {
                                value: data,
                                label: data
                              };
                              setRefOptions((prev) => [...prev, newOption]);
                              setValue(field?.name, data);
                            }
                          })}
                        />
                      </div>
                    ))}
                </div>
              )}

              {section?.name === 'currencyInfo' && (
                <div
                  className="grid gap-3"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))'
                  }}>
                  {section?.fields
                    ?.filter((field) => !field?.stopRender)
                    ?.map((field) => (
                      <div key={field?.name}>
                        <CommonInputFields
                          errors={errors}
                          control={control}
                          type={field?.type}
                          name={field?.name}
                          label={field?.label}
                          placeholder={field?.placeholder}
                          disabled={field?.disabled}
                          required={field?.required}
                          floatingLabel={field?.floatingLabel}
                          noBottomMargin={true}
                          {...((field?.name === 'usdToBDTRate' ||
                            field?.name === 'usdToTargetRate') && {
                            helpingText: getHelpingText(field),
                            onKeyPress: (e) => allowOnlyNumber(e),
                            onChangeCustom: (e) => {
                              if (field?.name) setValue('isRateModified', true);
                              handleDecimalInputs(e);
                            }
                          })}
                          {...(field?.type === 'searchableDropdown' && {
                            labelKey: field?.dataLabel,
                            valueKey: field?.dataValue,
                            options: field?.options,
                            isClearable: field.isClearable,
                            readOnly: field?.disabled,
                            onChangeHandler: handleCurrencyCategory
                          })}
                        />
                      </div>
                    ))}
                  {!!watch('isRateModified') && (
                    <div className="d-flex align-items-center mt-4">
                      <OverlayTrigger
                        overlay={
                          <Tooltip className="custom-tooltip-style">
                            Currency rate modified
                          </Tooltip>
                        }>
                        <BiInfoCircle color="red" size={26} />
                      </OverlayTrigger>
                    </div>
                  )}
                </div>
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
                <div
                  className={`${styles['table-container']} ${
                    watch('voucherCategoryId') && watch('transDate')
                      ? ''
                      : styles['blur']
                  }`}>
                  <Table responsive={isResponsive}>
                    <thead className="thead-primary">
                      <tr>
                        <th className="text-center">SL</th>
                        <th className="text-center">Account Number</th>
                        <th className="text-center">Account Name</th>
                        <th className="text-center">S/C/B</th>

                        <th className="text-center">Dr. Amount</th>
                        <th className="text-center">Cr. Amount</th>
                        <th className="text-center">Other Info</th>
                        <th className="text-center">Remarks / Note</th>

                        {hasSingleVoucherExcludePermission && (
                          <th className="text-center">Ex. Tax</th>
                        )}

                        <th className="text-center"></th>
                      </tr>
                    </thead>

                    <tbody>
                      {transactionRow.map((item, index) => {
                        return (
                          <tr key={item.id}>
                            {/*------------- SL Number -------------*/}
                            <td>{index + 1}</td>

                            {/*------------- Account Number -------------*/}
                            <td className="p-1">
                              <div
                                style={{
                                  minWidth: '150px'
                                }}>
                                <div className="position-relative">
                                  <CommonInputFields
                                    errors={errors}
                                    type={'autocomplete'}
                                    name={`transactionDetailsGlobals.${index}.accountNo`}
                                    options={allGlFiltered}
                                    dataLabel="accountNo"
                                    dataValue="accountNo"
                                    control={control}
                                    getSelectedValue={(obj) => {
                                      getSelectedValueGlName(
                                        obj,
                                        `transactionDetailsGlobals.${index}`
                                      );
                                    }}
                                    onPasteAutoFill
                                    noBottomMargin
                                    nestedData
                                    optionMaxHeight={'200px'}
                                  />
                                  {/* <Button
                                    className="position-absolute top-0 p-2"
                                    variant="outline-success"
                                    style={{ right: 0 }}>
                                    <BiSearch
                                      size={25}
                                      onClick={() => {
                                        setShowModal(true);
                                        setModalName(
                                          `transactionDetailsGlobals.${index}`
                                        );
                                      }}
                                    />
                                  </Button> */}
                                </div>

                                <div
                                  style={{
                                    fontSize: '0.65rem',
                                    paddingLeft: '0.875rem'
                                  }}>
                                  {/* {transactionDetailsGlobalsList?.[index]
                                    ?.currentAccTypeId &&
                                    getCurrentBalance(index)} */}
                                </div>
                              </div>
                            </td>

                            {/*------------- Account Name -------------*/}
                            <td className="p-1">
                              <div
                                style={{
                                  minWidth: '120px'
                                }}>
                                <CommonInputFields
                                  errors={errors}
                                  type={'text'}
                                  name={`transactionDetailsGlobals.${index}.accName`}
                                  control={control}
                                  disabled={true}
                                  noBottomMargin
                                  nestedData
                                />
                              </div>
                            </td>

                            {/*------------- S/C/B -------------*/}
                            <td className="p-1">
                              <div
                                style={{
                                  minWidth: '180px'
                                }}>
                                <CommonInputFields
                                  control={control}
                                  type={'searchableDropdown'}
                                  name={`transactionDetailsGlobals.${index}.scbId`}
                                  errors={errors}
                                  placeholder={'Any'}
                                  showToolTip
                                  toolTipKey="indicatorName"
                                  options={getValues(
                                    `transactionDetailsGlobals.${index}.scbDropdown`
                                  )}
                                  dataLabel="name"
                                  dataValue="id"
                                  customMinWidth="5rem"
                                  readOnly={
                                    !Array.isArray(
                                      watch(
                                        `transactionDetailsGlobals.${index}.scbDropdown`
                                      )
                                    ) ||
                                    watch(
                                      `transactionDetailsGlobals.${index}.scbDropdown`
                                    ).length === 0
                                  }
                                  nestedData
                                  noBottomMargin
                                  // getSelectedValue={(data) => {
                                  //   return;
                                  // }}
                                />
                              </div>
                            </td>

                            {/*------------- Dr. amount -------------*/}
                            <td className="p-1">
                              <div
                                style={{
                                  minWidth: '120px'
                                }}>
                                <CommonInputFields
                                  noBottomMargin
                                  errors={errors}
                                  nestedData
                                  type={'text'}
                                  style={{ textAlign: 'right' }}
                                  name={`transactionDetailsGlobals.${index}.drAmount`}
                                  disabled={watch(
                                    `transactionDetailsGlobals.${index}.crAmount`
                                  )}
                                  // placeholder={'Dr. amount'}
                                  control={control}
                                  onKeyPress={allowOnlyNumber}
                                  onChangeCustom={(e) => {
                                    let input = e.target.value;
                                    input = input
                                      .replace(/[^\d.]/g, '')
                                      .replace(
                                        /^(\d*\.)(.*)$/,
                                        (_, g1, g2) =>
                                          `${g1}${g2.replace(/\./g, '')}`
                                      );
                                    const parts = input.split('.');
                                    if (parts[0].length > 13) {
                                      parts[0] = parts[0].slice(0, 13);
                                    }
                                    if (parts[1] && parts[1].length > 2) {
                                      parts[1] = parts[1].slice(0, 2);
                                    }
                                    e.target.value = parts.join('.');
                                  }}
                                />
                              </div>
                            </td>

                            {/*------------- Cr. amount -------------*/}
                            <td className="p-1">
                              <div
                                style={{
                                  minWidth: '120px'
                                }}>
                                <CommonInputFields
                                  noBottomMargin
                                  errors={errors}
                                  nestedData
                                  type={'text'}
                                  style={{ textAlign: 'right' }}
                                  name={`transactionDetailsGlobals.${index}.crAmount`}
                                  disabled={watch(
                                    `transactionDetailsGlobals.${index}.drAmount`
                                  )}
                                  control={control}
                                  onKeyPress={allowOnlyNumber}
                                  onChangeCustom={(e) => {
                                    let input = e.target.value;
                                    input = input
                                      .replace(/[^\d.]/g, '')
                                      .replace(
                                        /^(\d*\.)(.*)$/,
                                        (_, g1, g2) =>
                                          `${g1}${g2.replace(/\./g, '')}`
                                      );
                                    const parts = input.split('.');
                                    if (parts[0].length > 13) {
                                      parts[0] = parts[0].slice(0, 13);
                                    }
                                    if (parts[1] && parts[1].length > 2) {
                                      parts[1] = parts[1].slice(0, 2);
                                    }
                                    e.target.value = parts.join('.');
                                  }}
                                />
                              </div>
                            </td>

                            {/*------------- Other Info -------------*/}
                            <td className="p-1">
                              <div
                                style={{
                                  minWidth: '250px'
                                }}>
                                <OverlayInput
                                  rowHeight={2}
                                  control={control}
                                  errors={errors}
                                  getValues={getValues}
                                  resetField={setValue}
                                  label={`Other Information > Row #${index + 1} :`}
                                  rowIndex={index}
                                  colIndex={index}
                                  voucherIndex={index}
                                  activeOverlay={activeOverlay}
                                  setActiveOverlay={setActiveOverlay}
                                  subFields={centerSetupSection[0].fields?.map(
                                    (descField) => ({
                                      ...descField,
                                      displayFieldNameKey: `transactionDetailsGlobals.${index}.${descField?.displayFieldNameKey}`,
                                      name: `transactionDetailsGlobals.${index}.${descField?.name}`,
                                      ...(descField?.isDynamic && {
                                        options: getOptions(
                                          descField?.id,
                                          watch(
                                            `transactionDetailsGlobals.${index}.dimension_${descField?.parentId}`
                                          )
                                        ),
                                        handler: (data) => {
                                          handleDimensionChange(
                                            descField,
                                            data
                                          );
                                          dimensionDropdownHandler(
                                            data,
                                            descField,
                                            `transactionDetailsGlobals.${index}.`
                                          );
                                        }
                                      })
                                    })
                                  )}
                                />
                              </div>
                            </td>

                            {/*------------- Remarks/Note -------------*/}
                            <td className="p-1">
                              <div
                                style={{
                                  minWidth: '150px'
                                }}>
                                <CommonInputFields
                                  // errors={errors}
                                  type={'text'}
                                  name={`transactionDetailsGlobals.${index}.accParticular`}
                                  control={control}
                                  noBottomMargin
                                />

                                {errors?.transactionDetailsGlobals && (
                                  <div className="text-danger">
                                    {
                                      errors?.transactionDetailsGlobals?.[index]
                                        ?.accParticular?.message
                                    }
                                  </div>
                                )}
                              </div>
                            </td>

                            {/*------------- tax checkbox -------------*/}
                            {hasSingleVoucherExcludePermission && (
                              <td>
                                <div
                                  className="text-center mt-2"
                                  // style={{
                                  //   minWidth: '2rem'
                                  // }}
                                >
                                  <CommonInputFields
                                    errors={errors}
                                    type={'checkbox'}
                                    name={`transactionDetailsGlobals.${index}.isIgnore`}
                                    control={control}
                                    onChange={rowExcludedFromTax}
                                  />
                                </div>
                              </td>
                            )}

                            {/*------------- Action Button -------------*/}
                            <td>
                              <div
                                className="text-center"
                                style={{
                                  minWidth: '3rem'
                                }}>
                                <Button
                                  type="button"
                                  className="p-0 m-0"
                                  variant="none"
                                  onClick={() => remove(index)}>
                                  <MdRemoveCircle
                                    style={{
                                      fontSize: '25px',
                                      color:
                                        transactionRow?.length < 3
                                          ? 'gray'
                                          : 'red',
                                      cursor: 'pointer'
                                    }}
                                  />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      <tr>
                        {/*------------- Particular -------------*/}
                        <td colSpan={3} rowSpan={2} className="p-1">
                          <CommonInputFields
                            label={'Particular'}
                            floatingLabel
                            errors={errors}
                            type="htmlTextarea"
                            name="genParticular"
                            control={control}
                            placeholder="Particular"
                            noBottomMargin
                            required
                            rows={2}
                          />
                        </td>

                        {/*------------- total amount -------------*/}
                        <td>
                          <div className="text-end fs-4 fw-bold">
                            Total Amount:
                          </div>
                        </td>
                        <td className="p-1">
                          <CommonInputFields
                            errors={errors}
                            type={'number'}
                            name={`totalDrAmount`}
                            control={control}
                            disabled={true}
                            value={totalAmounts().totalDrAmount}
                            noBottomMargin
                          />
                        </td>
                        <td className="p-1">
                          <CommonInputFields
                            errors={errors}
                            type={'number'}
                            name={`totalCrAmount`}
                            control={control}
                            disabled={true}
                            value={totalAmounts().totalCrAmount}
                            noBottomMargin
                          />
                        </td>
                        <td></td>
                        <td></td>
                        <td>
                          <Button
                            type="button"
                            className="p-0 m-0"
                            style={{
                              justifyContent: 'center',
                              alignItems: 'center',
                              display: 'flex'
                            }}
                            variant="none"
                            onClick={() => {
                              append({
                                ...journalDetailSingleRow,
                                serialNo: transactionRow?.length + 1
                              });
                            }}>
                            <MdAddCircle
                              style={{
                                width: '30px',
                                height: '30px',
                                color: 'green'
                              }}
                            />
                          </Button>
                        </td>
                        {hasSingleVoucherExcludePermission && <td></td>}
                      </tr>

                      {/*------------- remaining amount -------------*/}
                      {/*
                      <tr>
                        <td>
                          <div className="text-end fs-4 fw-bold">
                            Remaining Amt:
                          </div>
                        </td>
                        <td className="p-1">
                          <CommonInputFields
                            errors={errors}
                            type={'number'}
                            name={`remainingDrAmount`}
                            control={control}
                            disabled={true}
                            value={remainingAmounts().remainingDrAmount}
                            noBottomMargin
                          />
                        </td>

                        <td className="p-1">
                          <CommonInputFields
                            errors={errors}
                            type={'number'}
                            name={`remainingCrAmount`}
                            control={control}
                            disabled={true}
                            value={remainingAmounts().remainingCrAmount}
                            noBottomMargin
                          />
                        </td>

                        {hasSingleVoucherExcludePermission && <td></td>}

                        <td colSpan={2}></td>
                        <td>
                          <Button
                            type="button"
                            className="p-0 m-0"
                            style={{
                              justifyContent: 'center',
                              alignItems: 'center',
                              display: 'flex'
                            }}
                            variant="none"
                            onClick={() => {
                              append({
                                ...journalDetailSingleRow,
                                serialNo: transactionRow?.length + 1
                              });
                            }}>
                            <MdAddCircle
                              style={{
                                width: '30px',
                                height: '30px',
                                color: 'green'
                              }}
                            />
                          </Button>
                        </td>
                      </tr>
                      */}

                      {/*------------- excluded remaining amount -------------*/}
                      {/*
                      {hasSingleVoucherExcludePermission && (
                        <tr>
                          <td>
                            <div className="text-end fs-4 fw-bold">
                              Ex. Remaining Amt:
                            </div>
                          </td>
                          <td className="p-1">
                            <CommonInputFields
                              errors={errors}
                              type={'number'}
                              name={`exRemainingDrAmount`}
                              control={control}
                              disabled={true}
                              value={exRemainingAmounts().remainingDrAmount}
                              noBottomMargin
                            />
                          </td>

                          <td className="p-1">
                            <CommonInputFields
                              errors={errors}
                              type={'number'}
                              name={`exRemainingCrAmount`}
                              control={control}
                              disabled={true}
                              value={exRemainingAmounts().remainingCrAmount}
                              noBottomMargin
                            />
                          </td>
                          <td colSpan={4}></td>
                        </tr>
                      )}
                      */}

                      {/*------------- amount in words -------------*/}
                      <tr>
                        <td>
                          <div className="text-end fs-4 fw-bold">
                            Amount In Words:
                          </div>
                        </td>
                        <td colSpan={hasSingleVoucherExcludePermission ? 6 : 5}>
                          <div
                            style={{
                              overflow: 'hidden'
                            }}>
                            <CommonInputFields
                              // errors={errors}
                              type={'htmlTextarea'}
                              name={`amountInWords`}
                              control={control}
                              disabled={true}
                              placeholder={'Amount in Words'}
                              value={amountInWords()}
                              noBottomMargin
                            />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </div>
              )}

              {section?.name === 'attachmentInfo' && (
                <Accordion defaultActiveKey={hasInvoiceId && '1'}>
                  <AccordionItem
                    eventKey="1"
                    style={{
                      marginBottom: 0,
                      paddingBottom: 0
                    }}>
                    <AccordionHeader style={{ lineHeight: '0.8' }}>
                      <span className="fs-5 fw-bold">
                        Upload Files or Attach Requisition Details
                      </span>
                    </AccordionHeader>
                    <AccordionBody>
                      <Row>
                        <Col lg={6} md={12}>
                          <Label label={'Attachments'} required={false} />

                          <CustomAttachment
                            control={control}
                            multiple={true}
                            lengthInfo={`(Width: 250px X Height: 250px)`}
                            aspectRatioInfo={'100/100'}
                            registerName={'files'}
                          />

                          {/* previews_files */}
                          <PreviewInvoiceAttachments
                            deletedIds={deletedIds}
                            setDeletedIds={storeDeletedIds}
                            files={invoiceEditData?.voucherAttachments?.filter(
                              (item) => !!item?.transactionNo
                            )}
                          />

                          {reqAttachments?.length > 0 && (
                            <PreviewInvoiceAttachments
                              deletedIds={deletedIds}
                              setDeletedIds={storeDeletedIds}
                              files={reqAttachments}
                              hideDeleteBtn
                            />
                          )}
                        </Col>
                        <Col lg={6} md={12}>
                          <CommonInputFields
                            control={control}
                            type={'searchableDropdown'}
                            name={'requisitionId'}
                            label={'Requisition'}
                            disabled={false}
                            required={false}
                            floatingLabel={true}
                            noBottomMargin={true}
                            errors={errors}
                            labelKey={'code'}
                            valueKey={'id'}
                            options={requisitionListDD}
                            optionMaxWidth={'400px'}
                          />
                        </Col>
                      </Row>
                    </AccordionBody>
                  </AccordionItem>
                </Accordion>
              )}

              {section?.name === 'chequeInfo' && (
                <>
                  <div className="d-flex justify-content-end mb-3">
                    <div className="d-flex align-items-center justify-content-end">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="val-includeChequeInfo"
                        name="val-includeChequeInfo"
                        checked={includeChequeInfo}
                        onChange={handleChequeBox}
                      />
                      <label
                        className="col-form-label ps-3"
                        htmlFor="val-includeChequeInfo">
                        Include Cheque Information
                      </label>
                    </div>
                  </div>

                  {includeChequeInfo && (
                    <Row>
                      {section?.fields?.map((field) => (
                        <Col
                          key={field?.name}
                          xs={12}
                          sm={6}
                          lg={4}
                          xl={3}
                          xxl={2}>
                          <CommonInputFields
                            control={control}
                            type={field?.type}
                            name={field?.name}
                            label={field?.label}
                            placeholder={field?.placeholder}
                            disabled={field?.disabled}
                            required={field?.required}
                            floatingLabel={field?.floatingLabel}
                            noBottomMargin={field?.noBottomMargin}
                            errors={errors}
                            {...(field?.type === 'datePicker' && {
                              readOnly: field?.disabled,
                              canEdit: true,
                              min:
                                field?.name === 'expireDate'
                                  ? new Date(passDate)
                                  : ''
                            })}
                            {...(field?.type === 'dropdown' && {
                              dataLabel: field?.dataLabel,
                              dataValue: field?.dataValue,
                              options: field?.options
                              // getSelectedValue: (data) => {
                              //   return;
                              // }
                            })}
                            {...(field?.type === 'searchableDropdown' && {
                              labelKey: field?.dataLabel,
                              valueKey: field?.dataValue,
                              options: field?.options,
                              isClearable: field?.isClearable,
                              onChangeHandler: (data) => {
                                if (field?.name === 'bankId') {
                                  setValue('bankBranchId', '', {
                                    shouldDirty: true
                                  });
                                }
                                return;
                              }
                            })}
                          />
                        </Col>
                      ))}
                    </Row>
                  )}
                </>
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
              className="col-form-label px-3 fw-bold text-secondary"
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
              onClick={handleTemplateValidation}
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
