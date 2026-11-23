// --- third-party packages ---
import { useRef, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import {
  copyReferenceForSubmit,
  countSingleBankLedgers
} from '@accounting/components/GLmodule/Helpers365/bankReference';
import {
  buildAttachmentFileKey,
  buildAttachmentsPayload,
  buildDimensionItem,
  buildInitialValues
} from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import { buildRatePayload } from '@accounting/components/GLmodule/Helpers365/rateInformation';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import usePost from '@accounting/hooks/use-post.hook';
import copyToClipboard from '@accounting/utilities/AccCopyToClipBoard';
import { reconGlTypes } from '@accounting/utils/constants';
import { notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import {
  isIdempotencyKeyRetired,
  useIdempotencyKey
} from '@accounting/utils/idempotencyKey';
import {
  checkForConfirmation,
  escapeHtml,
  toPositiveIntOrNull
} from '@accounting/utils/other-text';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';

// --- local ---
import { hasChequeData } from '../config/voucherSections';
import { checkCrDrAmount } from '../logic/checkCrDrAmount';
import { SUBMIT_MESSAGES } from '../logic/validationMessages';

const attachSwalCopyButtonHandler = (docNo) => {
  document.getElementById('swal-copy-btn')?.addEventListener('click', () => {
    copyToClipboard(String(docNo));
  });
};

// This form is always ONE voucher. In batch terms it is voucher index 0, and
// the three things the batch endpoint correlates have to agree on that: the
// multipart file keys (`voucher-1-row-N-file-M`), each row's
// `attachments[].fileKey`, and the voucher's own `voucherId`.
const VOUCHER_INDEX = 0;

/**
 * A NEW single voucher is created through the batch endpoint
 * (VoucherEntry/Save, was ModuleWiseTransactionMultipleAdd) as a batch of one,
 * so creation has one backend path for both entry forms. Editing still sends
 * the bare voucher (plus a root idempotencyKey), to VoucherEntry/UpdateVoucher
 * (was ModuleWiseTransactionUpdate).
 *
 * Root shape mirrors MultiVoucher365.jsx's submit, idempotencyKey included. A
 * single voucher has no batch date of its own, so its Voucher Date is the
 * batchDate (unlike the batch form, where batchDate is a separate field seeded
 * to today). It reuses the already-formatted transDate, so the two cannot
 * disagree. voucherId is the batch endpoint's per-voucher correlation key,
 * `voucherIndex + 1` exactly as batch sends it.
 */
const toBatchOfOne = (voucher, idempotencyKey) => ({
  idempotencyKey,
  batchDate: voucher.transDate,
  batchReference: '',
  moduleWiseTransactions: [{ ...voucher, voucherId: VOUCHER_INDEX + 1 }]
});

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
  // Flat dimension mode only - see buildDimensionItem.
  flatDimensionIds = null,
  activeBranch,
  conversionRates,
  rateTypeCode,
  setActiveOverlay,
  setReqAttachments,
  setTempName,
  setShouldResetForm,
  resetInvoiceEditData,
  invoiceDataRefetch
}) {
  const [deletedIds, setDeletedIds] = useState(['']);
  const isResettingRef = useRef(false);

  // Sent on create (VoucherEntry/Save) AND update (VoucherEntry/UpdateVoucher).
  // One key per save: made when the form opens, re-sent on every retry of the
  // same save (a failed submit never renews it), renewed after a successful
  // save (cleanForm) or a Clear (resetForm).
  const { getIdempotencyKey, renewIdempotencyKey } = useIdempotencyKey();

  // companyInfo.reportingCurrencies is
  // [{ id, code, initialBankRate, initialIATARate }] - the currency list behind
  // exchangeRateInfo on a NEW voucher, and the only place a saved currency's id
  // can be recovered from when editing (the master returns its saved rates by
  // code alone). companyInfo.hasIATARate decides whether Rate Type is even a
  // choice. See rateInformation.js.
  const { companyInfo } = useUserContext();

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
    renewIdempotencyKey();

    if (hasInvoiceId) {
      // reset() restores the edit payload, and useVoucherRateFields.js re-seeds
      // `rates` from the master's own rateInformation right after (its "rates
      // is empty" trigger) - so the voucher comes back at the rates it was
      // booked at, without this hook holding a copy of them.
      reset();
      setShouldResetForm((prev) => !prev);
    } else {
      // buildInitialValues() (not the plain initialValues object) so the
      // cleared form comes back with today's date pre-selected again.
      reset(buildInitialValues());
    }
  };

  const cleanForm = async (isEdit = false) => {
    // The next voucher is a new save, so it gets its own idempotency key.
    renewIdempotencyKey();
    await resetInvoiceEditData(isEdit);
    setReqAttachments([]);
    setTempName('');
    reset(buildInitialValues());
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

  // A bank voucher only "has a cheque" once the user has entered something -
  // see chequeAllOrNone.js for why the data is the signal now.
  const hasCheque = isBankPath && hasChequeData(bankInfo);

  const bankInfoPayload = {
    ...bankInfo,
    id: invoiceEditData?.bankCheque?.id,
    chequeType: parseInt(bankInfo?.chequeType),
    passDate: formatDate(bankInfo?.passDate),
    expireDate: formatDate(bankInfo?.expireDate)
  };

  const { mutateAsync: attachmentMutation, isLoading: attachmentLoading } =
    usePost(
      API.create_voucher_attachment__url,
      (msg) => {
        notifySuccess(msg);
      },
      errorMessageHandler,
      true
    );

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

  const { mutate: journalSubmitMutation, isLoading: journalSubmitLoading } =
    usePost(
      // Batch endpoint, batch of one - see toBatchOfOne.
      API.PostMultipleVouchers,
      async (msg, res) => {
        // The batch endpoint answers with one entry per submitted voucher
        // ({ voucherId, documentNumber, batchCode, ... }) - here exactly one.
        const created = Array.isArray(res) ? res[0] : res;

        setValue('submit-txno', created?.documentNumber || '', {
          shouldDirty: true
        });

        // Voucher No. only - the batchCode the endpoint also returns is
        // deliberately not shown for a single voucher.
        const docNo = created?.documentNumber ?? '-0-';
        setTimeout(() => {
          Swal.fire({
            title: msg,
            html: `<p>Voucher No: ${escapeHtml(docNo)} <i id="swal-copy-btn" class="fa-solid fa-copy" style="cursor:pointer" title="Copy"></i></p>`,
            icon: 'success',
            didOpen: () => attachSwalCopyButtonHandler(docNo)
          });
        }, 100);

        // Voucher-level `files` only - row attachments already went up inside
        // the submit itself. (AttachmentsSection is commented out in
        // Journals/index.jsx, so `files` is empty today.)
        if (created?.documentNumber && files?.length > 0) {
          const formData = new FormData();
          for (let i = 0; i < files?.length; i++) {
            formData.append('Files', files[i]);
          }
          formData.append('TransactionNo', String(created.documentNumber));

          await attachmentMutation(formData);
        }

        cleanForm();
      },
      (err) => {
        if (isIdempotencyKeyRetired(err)) renewIdempotencyKey();
        errorMessageHandler(err);
      },
      true
    );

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
      (err) => {
        if (isIdempotencyKeyRetired(err)) renewIdempotencyKey();
        errorMessageHandler(err);
      },
      true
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

  // The reference copy (bankReference.js): with exactly one bank account row,
  // its reference fills every other row whose Reference is empty; with no bank
  // row, a single reference text does the same. Runs here, as the LAST step -
  // after validation and after the "proceed without attachment" confirm - so
  // cancelling that confirm leaves the form as the user typed it. Written to
  // the form too, so the screen shows what was sent; the note under the row
  // table told the user beforehand.
  const withReferenceCopy = (formData) => {
    const rows = formData?.transactionDetailsGlobals ?? [];
    const copiedRows = copyReferenceForSubmit(
      rows,
      countSingleBankLedgers,
      (index, reference) =>
        setValue(`transactionDetailsGlobals.${index}.reference`, reference, {
          shouldDirty: true
        })
    );
    return copiedRows === rows
      ? formData
      : { ...formData, transactionDetailsGlobals: copiedRows };
  };

  const submitJournal = async (formData) => {
    function submitHandler(validData) {
      if (!checkAccountNames(validData)) return;
      const data = withReferenceCopy(validData);

      // The three balance checks that used to live here (total must be
      // positive, Dr === Cr, excluded Dr === excluded Cr) are yup rules now -
      // see SingleVoucherValidation.js. They render inline on the totals row
      // like batch voucher instead of firing a toast after the user has
      // already pressed Submit/Update, and being in the resolver means this
      // handler is never even reached while any of them fails.

      const payload = {
        id: invoiceEditData?.id,
        transDate: formatDate(data?.transDate),
        // Voucher-level isIgnore is UI-only (FormActions.jsx's "Select All"
        // convenience checkbox) - the backend now derives tax exclusion
        // purely from each row's own isIgnore below, so it's deliberately
        // not sent here.

        genParticular: data?.genParticular,
        purchaseOrderNumber: data?.purchaseOrderNumber,
        voucherCategoryId: data?.voucherCategoryId,

        requisitionNo: data?.requisitionId || null,
        paymentMode: data?.paymentMode || null,
        referenceCode: data?.referenceCode || null,

        // Coerced: the master returns rateType as a STRING ("1") on edit, and
        // the API expects a number. See the same guard in useJournalForm.js -
        // this one covers the payload, that one keeps the dropdown's own
        // id-matching working.
        rateType: toPositiveIntOrNull(data?.rateType),
        isRateModified: !!data?.isRateModified,

        // usdToBranchCurrencyRate + exchangeRateInfo, the same keys the batch
        // voucher sends (MultiVoucher365.jsx) - shared builder so the two
        // can't drift.
        //
        // The legacy usdToTargetRate/usdToBDTRate pair used to come out of here
        // too, on create AND edit - now obsolete, commented (not deleted)
        // inside buildRatePayload/buildLegacyRates in rateInformation.js.
        //
        // On UPDATE the master's own saved rateInformation wins, so re-saving
        // an old voucher can't silently re-book it at today's rate. On create
        // there is none, and it falls through to the live GetConversionRate
        // rows + the company's reporting currencies.
        ...buildRatePayload({
          savedRateInformation: hasInvoiceId
            ? invoiceEditData?.rateInformation
            : null,
          conversionRates,
          activeBranch,
          reportingCurrencies: companyInfo?.reportingCurrencies,
          rateValues: data?.rates,
          rateTypeCode
        }),

        // Voucher-wide, not per-row - attachment ids are globally unique, so
        // the backend doesn't need them grouped by row, just one flat list
        // of everything removed across every row of this voucher. Includes
        // both attachments removed from a still-present row AND attachments
        // that belonged to a row the user deleted entirely (captured into
        // deletedRowAttachmentIds before the row was spliced out - see
        // Journals/index.jsx's handleRemoveRow).
        //
        // Edit only: a new voucher has no saved attachments to delete, and the
        // batch endpoint it is created through takes no such key.
        ...(hasInvoiceId && {
          deletedAttachmentIds: [
            ...(data?.transactionDetailsGlobals?.flatMap(
              (details) => details?.deletedAttachmentIds ?? []
            ) ?? []),
            ...(data?.deletedRowAttachmentIds ?? [])
          ]
        }),

        moduleWiseTransactionDetails: data?.transactionDetailsGlobals?.map(
          (details, index) => ({
            // Edit only. On create there are no saved rows, yet a row can still
            // carry an `id`: loading a template spreads the template's own
            // detail record into the row (useVoucherTemplates.js), id and all,
            // and that must never reach the backend as a transaction-detail id.
            ...(hasInvoiceId && { id: details?.id }),
            // Renumbered 1..n in the order the rows appear on screen, NOT
            // round-tripped from the API.
            //
            // Two numbering schemes used to collide: existing rows kept their
            // saved serialNo while a new row got `transactionRow.length + 1`
            // (EntryTable.jsx). Delete a row from the middle of 1,2,3 and add
            // one and the newcomer takes `2 + 1 = 3` - a duplicate of the row
            // already holding 3. Gaps were possible the same way.
            //
            // Safe because `id` above is what identifies an existing row to the
            // backend; serialNo is positional. Batch voucher already does this
            // (mapTransactionsForApi assigns `mapped.length + 1`), so this also
            // brings the two submit builders in line. The form never displays
            // this value either - EntryRow's SL cell renders `index + 1`.
            serialNo: index + 1,
            isIgnore: details?.isIgnore,
            chartofAccountId: !details.isReconGL
              ? details.chartofAccountId
              : null,
            customerId:
              details.reconGlFor === reconGlTypes.Customer
                ? details.scbId
                : null,
            supplierId:
              details.reconGlFor === reconGlTypes.Vendor ? details.scbId : null,
            bankAccountId:
              details.reconGlFor === reconGlTypes.Bank ? details.scbId : null,
            employeeId:
              details.reconGlFor === reconGlTypes.Employee
                ? details.scbId
                : null,
            feederId:
              details.reconGlFor === reconGlTypes.Feeder ? details.scbId : null,

            reconGlId: details?.reconGlId || null,

            drCrAmount: checkCrDrAmount({
              drAmount: details?.drAmount,
              crAmount: details?.crAmount
            }),
            accountParticular: details?.accParticular,
            reference: details?.reference ?? '',

            dimensionItem: buildDimensionItem(details, '', flatDimensionIds),
            // One fileKey + isIgnore per NEW attachment on this row (never
            // one shared entry for the whole row) - matches
            // mapTransactionsForApi's batch-voucher logic exactly, see
            // buildAttachmentsPayload.
            attachments: buildAttachmentsPayload(
              VOUCHER_INDEX,
              index,
              details?.attachment
            )
          })
        ),
        bankCheque: hasCheque
          ? {
              ...bankInfoPayload,
              chequeAmount: parseFloat(totalAmounts().totalCrAmount) || 0
            }
          : null
      };

      // bankCheque is still omitted entirely (never sent as null) when it
      // doesn't apply. What changed: the gate used to be the "Include Cheque
      // Information" checkbox, which no longer exists - it's now "bank voucher
      // AND the user actually entered cheque data", using the same field list
      // the all-or-nothing validation uses (chequeAllOrNone.js) so the two can't
      // disagree. No payload key was dropped by that change.
      const { bankCheque, ...rest } = payload;
      const formattedPayload = hasCheque ? payload : rest;

      // Update: the bare voucher with the key at its root. Create: the batch
      // of one, key at the batch root.
      const idempotencyKey = getIdempotencyKey();
      const form = new FormData();
      form.append(
        'payload',
        JSON.stringify(
          hasInvoiceId
            ? { idempotencyKey, ...formattedPayload }
            : toBatchOfOne(formattedPayload, idempotencyKey)
        )
      );
      data?.transactionDetailsGlobals?.forEach((row, index) => {
        (row?.attachment ?? [])
          .filter((att) => !att?.isExisting)
          .forEach((att, fileIndex) => {
            if (att?.file) {
              form.append(
                buildAttachmentFileKey(VOUCHER_INDEX, index, fileIndex),
                att.file
              );
            }
          });
      });

      if (hasInvoiceId) return journalUpdateMutation(form);
      else return journalSubmitMutation(form);
    }

    setActiveOverlay(null);
    const hasRowAttachments = formData?.transactionDetailsGlobals?.some(
      (row) => (row?.attachment?.length ?? 0) > 0
    );
    const noFilesUploaded = !files?.length && !hasRowAttachments;
    const noVoucherAttachments = !invoiceEditData?.voucherAttachments?.length;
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
        return submitHandler(formData);
      }
    } else return submitHandler(formData);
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
