import { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useFieldArray, useForm } from 'react-hook-form';
import formatDate from '@/accounting/utils/formatDate';
import { singleVoucherValidation } from '@/accounting/components/GLmodule/Helpers365/SingleVoucherValidation';
import { VOUCHER_DATE_CONTEXT_KEY } from '@/accounting/components/GLmodule/Helpers365/voucherDateAllowed';
import {
  buildInitialValues,
  reverseDimensionItem
} from '@/accounting/components/GLmodule/Helpers365/initialConfiguration';
import { getReconPartyFromRow } from '@/accounting/components/GLmodule/Helpers365/reconDropdownUrl';
import { DEFAULT_RATE_TYPE_ID } from '@/accounting/components/GLmodule/Helpers365/rateInformation';
import { toPositiveIntOrNull } from '@/accounting/utils/other-text';
import { getFileUrl } from '@/utilities/fileUrlUtils';
import { ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';

// Each row's existing (already-uploaded) attachments come back as
// {id, moduleWiseTransactionMasterId, moduleWiseTransactionDetailsId,
// isIgnore, fileName, filePath, size} - stamped isExisting so the row-wise
// attachment UI can tell them apart from a freshly picked local file (which
// has a real File object under `.file` instead of a `.url`). `size` (bytes)
// is carried through so the per-voucher attachment cap accounts for what's
// already uploaded, not just newly-picked files - see sumRowsAttachmentBytes.
// GetModuleWiseTransactionById does NOT return `fileUrl` - only `filePath` -
// so the viewable/downloadable URL is built here via getFileUrl (private/
// `Download` variant, since this is an authenticated edit view). `fileUrl`
// is kept as a fallback in case some other caller of this same shape ever
// does provide a ready-made URL.
const mapExistingAttachments = (attachments = []) =>
  (attachments ?? []).map((att) => ({
    isExisting: true,
    id: att?.id,
    url:
      att?.fileUrl ||
      (att?.filePath
        ? getFileUrl(ACCOUNTING_BASE_URL, att.filePath, false)
        : ''),
    fileName: att?.fileName,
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
  documentTypeList,
  // `yearInfo.data` from API.FinancialDateTransaction. Published as RHF form
  // context so the transDate yup rule can reject blocked weekends/holidays;
  // RHF refreshes context every render, so this working while the query is
  // still in flight is expected (the rule fails open until it lands).
  financialPeriod = null
}) {
  // Built once per mount, NOT inline: it carries fresh Date instances for the
  // pre-selected Voucher / Cheque dates, so a new object every render would
  // never be deep-equal to the last and RHF's `values` option below would
  // reset the form on every single render.
  const createModeValues = useMemo(() => buildInitialValues(), []);

  const form = useForm({
    resolver: yupResolver(singleVoucherValidation),
    context: { [VOUCHER_DATE_CONTEXT_KEY]: financialPeriod },
    defaultValues: createModeValues,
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
                item?.employeeCode ||
                item?.reconGlNo,
              accName:
                item?.chartofAccountName ||
                item?.customerName ||
                item?.supplierName ||
                item?.bankAccountName ||
                item?.employeeName,
              type: item?.postingKeyType || null,
              reconGlId: item?.reconGlId || null,
              // Exactly one party id is ever set on a recon row, so this reads
              // as "whichever one the row is linked to". Employee (recon type
              // 6) has to be in this chain or an employee-linked row reopens
              // with an empty S / C / E field and silently submits null.
              scbId:
                item?.customerId ||
                item?.supplierId ||
                item?.bankAccountId ||
                item?.employeeId ||
                null,
              isReconGL: !!(item?.reconGlId && item?.reconGlName),
              reconGlFor:
                getReconPartyFromRow(item)?.reconGlFor ??
                item?.reconGlFor ??
                '',
              chartofAccountId:
                item?.customerId ||
                item?.supplierId ||
                item?.bankAccountId ||
                item?.employeeId ||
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

          // The per-currency `rates` object is NOT hydrated here: the master
          // returns its saved rates under `rateInformation.currencyRates`,
          // keyed by code with no currency id, so recovering the ids needs the
          // company's reporting-currency list. useVoucherRateFields.js owns
          // that and seeds `rates` itself.
          // rateType/isRateModified live under `rateInformation`, not flat on
          // the voucher itself (see Journals.old.jsx's equivalent hydration,
          // and savedRateInformation below, which is fed the same nested
          // object) - a flat invoiceEditData?.rateType is always undefined, so
          // reading only that path silently defaulted every edited voucher
          // back to Bank regardless of its real saved rate type. Falling back
          // to the flat path afterwards costs nothing if a future API
          // response ever duplicates it there too.
          // Coerced: the master returns this as a STRING ("1"). Left as one it
          // fails the dropdown's strict `option.id === rateType` match in
          // useVoucherRateFields.js, which reads as "not a valid selection" and
          // silently resets a saved IATA voucher back to Bank.
          rateType:
            toPositiveIntOrNull(
              invoiceEditData?.rateInformation?.rateType ??
                invoiceEditData?.rateType
            ) ?? DEFAULT_RATE_TYPE_ID,
          isRateModified: !!(
            invoiceEditData?.rateInformation?.isRateModified ??
            invoiceEditData?.isRateModified
          )
        }
      : createModeValues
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
