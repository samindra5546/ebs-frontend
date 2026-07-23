import { yupResolver } from '@hookform/resolvers/yup';
import { useFieldArray, useForm } from 'react-hook-form';
import formatDate from '@/accounting/utils/formatDate';
import { singleVoucherValidation } from '@/accounting/components/GLmodule/Helpers365/SingleVoucherValidation';
import {
  initialValues,
  reverseDimensionItem
} from '@/accounting/components/GLmodule/Helpers365/initialConfiguration';

// Each row's existing (already-uploaded) attachments come back as
// {id, moduleWiseTransactionMasterId, moduleWiseTransactionDetailsId,
// isIgnore, fileUrl, size} - stamped isExisting so the row-wise attachment UI
// can tell them apart from a freshly picked local file (which has a real
// File object under `.file` instead of a `.url`). `size` (bytes) is carried
// through so the per-voucher attachment cap accounts for what's already
// uploaded, not just newly-picked files - see sumRowsAttachmentBytes.
const mapExistingAttachments = (attachments = []) =>
  (attachments ?? []).map((att) => ({
    isExisting: true,
    id: att?.id,
    url: att?.fileUrl,
    isIgnore: att?.isIgnore,
    size: att?.size ?? 0
  }));

/**
 * Owns the react-hook-form instance for single voucher entry.
 *
 * In create mode the form starts from `initialValues`. In edit mode it hydrates
 * from `invoiceEditData`: splits the signed `drCrAmount` back into dr/cr, restores
 * dimensions via reverseDimensionItem, reconstructs account no/name + scbId from whichever
 * of COA/customer/supplier/bank/recon fields is set, and maps rate/cheque fields.
 *
 * Also provides the `transactionDetailsGlobals` field array (rows).
 */
export default function useJournalForm({
  hasInvoiceId,
  invoiceEditData,
  documentTypeList
}) {
  const form = useForm({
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
              accParticular: item?.accountParticular || null,
              attachment: mapExistingAttachments(item?.attachments),
              deletedAttachmentIds: []
            })),
          transDate: formatDate(invoiceEditData?.transDate),
          genParticular: invoiceEditData?.genParticular || '',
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

          // TEMP: hardcoded to 1 pending backend rate-calculation work -
          // rather than restoring the voucher's real saved rate (which may
          // be null/missing while that work is pending), same as
          // initialConfiguration.js's initialValues. REVERT once the
          // backend is ready.
          rateType: 1,
          isRateModified: false,
          usdToTargetRate: 1,
          usdToBDTRate: 1
        }
      : initialValues
  });

  const {
    fields: transactionRow,
    append,
    remove,
    replace
  } = useFieldArray({
    control: form.control,
    name: 'transactionDetailsGlobals'
  });

  // return `form` whole (not spread) so its formState proxy keeps tracking reads
  return { form, transactionRow, append, remove, replace };
}
