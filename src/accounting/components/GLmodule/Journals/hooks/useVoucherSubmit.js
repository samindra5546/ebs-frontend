import { useRef, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import { notifySuccess } from '@/flight/components/SharedLayouts/Toaster';
import { API } from '@/accounting/api/endpoints';
import errorMessageHandler from '@/accounting/hooks/errorMessageHandler';
import usePost from '@/accounting/hooks/use-post.hook';
import copyToClipboard from '@/accounting/utilities/AccCopyToClipBoard';
import { reconGlTypes } from '@/accounting/utils/constants';
import formatDate from '@/accounting/utils/formatDate';
import { checkForConfirmation, toPositiveIntOrNull } from '@/accounting/utils/other-text';
import useLoadingSwal from '@/accounting/utils/useLoadingSwal';
import useLoadingToast from '@/accounting/utils/useLoadingToast';
import { buildMetaData, initialValues } from '@/accounting/components/GLmodule/Helpers365/initialConfiguration';
import { checkCrDrAmount } from '../logic/checkCrDrAmount';
import { SUBMIT_MESSAGES } from '../logic/validationMessages';

/**
 * Orchestrates submit for single voucher entry.
 *
 * - Builds the signed API payload (Debit +, Credit −; recon XOR COA; dimensions → metaData).
 * - Enforces the balance rules (Dr = Cr, excluded Dr = Cr) before POST.
 * - Creates or updates the voucher, then uploads attachments AFTER the document number exists.
 * - Owns reset/clean of the form and the deleted-attachment id list.
 */
export default function useVoucherSubmit({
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
}) {
  const [deletedIds, setDeletedIds] = useState(['']);
  const isResettingRef = useRef(false);

  const files = useWatch({ control, name: 'files' });
  const _deletedIds = deletedIds?.filter((id) => id !== '');

  const resetForm = async () => {
    const goAhead = await checkForConfirmation({
      msg: 'You are going to clear all your entries, the form will be empty.',
      isWarning: true
    });
    if (!goAhead) return;

    setActiveOverlay(null);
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
    setReqAttachments([]);
    setTempName('');
    reset({ ...initialValues });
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
            html: `<p>Voucher No: ${docNo} <i id="swal-copy-btn" class="fa-solid fa-copy" style="cursor:pointer" title="Copy"></i></p>`,
            icon: 'success',
            didOpen: () => {
              document
                .getElementById('swal-copy-btn')
                ?.addEventListener('click', () => {
                  copyToClipboard(String(docNo));
                });
            }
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
            html: `<p>Voucher No: ${docNo} <i id="swal-copy-btn" class="fa-solid fa-copy" style="cursor:pointer" title="Copy"></i></p>`,
            icon: 'success',
            didOpen: () => {
              document
                .getElementById('swal-copy-btn')
                ?.addEventListener('click', () => {
                  copyToClipboard(String(docNo));
                });
            }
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
      const message = SUBMIT_MESSAGES.selectValidAccountAtRows(missingNames);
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
        toast.error(SUBMIT_MESSAGES.totalMustBePositive);
        return;
      }
      if (total?.totalDrAmount !== total?.totalCrAmount) {
        toast.error(SUBMIT_MESSAGES.drCrMustBeEqual);
        return;
      }

      //excluded amount
      if (total?.exTotalDrAmount !== total?.exTotalCrAmount) {
        toast.error(SUBMIT_MESSAGES.excludedDrCrMustBeEqual);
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

              departmentSetupId: null,
              airportId: null,
              posId: null,

              metaData: buildMetaData(details)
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
      let formattedPayload = null;
      includeChequeInfo
        ? (formattedPayload = payload)
        : (formattedPayload = rest);

      if (hasInvoiceId) return journalUpdateMutation(formattedPayload);
      else return journalSubmitMutation(formattedPayload);
    }

    // ------------------ checker mechanisms --------------------
    setActiveOverlay(null);
    const noFilesUploaded = !(files?.length > 0);
    const noVoucherAttachments = !(
      invoiceEditData?.voucherAttachments?.length > 0
    );
    if (
      (!hasInvoiceId && noFilesUploaded) ||
      (hasInvoiceId && noVoucherAttachments && noFilesUploaded)
    ) {
      if (
        await checkForConfirmation({
          msg: SUBMIT_MESSAGES.proceedWithoutAttachment,
          isWarning: true
        })
      ) {
        return submitHandler(data);
      }
    } else return submitHandler(data);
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

  return {
    files,
    deletedIds,
    storeDeletedIds,
    resetForm,
    submitJournal,
    onInvalidSubmit,
    journalSubmitLoading,
    journalUpdateLoading,
    attachmentLoading,
    attachmentUpdateLoading
  };
}
