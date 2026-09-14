import { formatFileSize } from '@/accounting/components/GLmodule/Helpers365/batchVoucherConfig';
import { getFileExtension } from '@/constants/allowedFileTypes';
import { ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';
import { getFileUrl } from '@/utilities/fileUrlUtils';

/**
 * The backend returns voucher attachments in TWO different shapes, and both are
 * live. Normalise at the boundary so every view component downstream deals with
 * exactly one shape.
 *
 * 1. Requisition attachments — `voucherAttachments` on the voucher master.
 *    This key is NOT deprecated; it now carries requisition-sourced files only.
 *      { id, baseUrl, filePath, fileName, transactionNo }
 *    URL is split across two fields, a real `fileName` is present, no size.
 *
 * 2. Row attachments — `moduleWiseTransactionDetails[].attachments`.
 *    Where regular voucher attachments live since they became row-wise.
 *      { id, moduleWiseTransactionMasterId, moduleWiseTransactionDetailsId,
 *        isIgnore, fileUrl, size }
 *    One ready-made `fileUrl`, a byte `size`, and **no fileName**.
 *
 * Adding a third shape later means editing this function, not the render tree.
 *
 * `baseUrl` is the SERVICE that can serve the file, not the bucket. These are
 * private attachments: the only way to read one back is that service's own
 * `/api/File/Download?key=<filePath>`, which needs the Bearer token. The
 * `baseUrl` the API returns on the requisition shape points at the BUCKET, and
 * the `${baseUrl}/${filePath}` this used to build 403s - it is deliberately
 * ignored now. Requisition-sourced files (`voucherAttachments`) must be
 * normalised with REQUISITION_BASE_URL, since that service owns them; row
 * attachments default to accounting.
 *
 * `fileUrl` still wins when present - same precedence as
 * useJournalForm.js's mapExistingAttachments, the proven reference for this
 * shape - on the assumption that a ready-made URL is already serviceable.
 *
 * @returns {{id, url, name, sizeLabel, ext, isIgnore, raw}}
 */
export const normalizeAttachment = (file = {}, baseUrl = ACCOUNTING_BASE_URL) => {
  const url =
    file?.fileUrl ||
    (file?.filePath ? getFileUrl(baseUrl, file.filePath, false) : '');

  // Row attachments carry no fileName, so fall back to the stored key's last
  // segment. NOTE: that segment is the stored GUID (`de04b945-….pdf`), not what
  // the user uploaded - readable, but not their filename. The backend would
  // need to return `fileName` to fix that properly; until then the extension at
  // least stays correct.
  //
  // `filePath` is read BEFORE `url`: now that `url` is a
  // `.../api/File/Download?key=<filePath>` link, its last '/' segment is only
  // the file name when the key itself contains a '/'. For a flat key the last
  // segment is `Download?key=file.png`, which trims to the literal "Download" -
  // i.e. every such file would be labelled "Download".
  const lastSegment = (value) => value?.split('/')?.pop()?.split('?')?.[0];
  const name =
    file?.fileName ||
    lastSegment(file?.filePath) ||
    lastSegment(url) ||
    'Attachment';

  return {
    id: file?.id,
    url,
    name,
    // Only the row shape reports bytes; '' renders as nothing.
    sizeLabel: file?.size ? formatFileSize(file.size) : '',
    ext: getFileExtension(name || url),
    isIgnore: !!file?.isIgnore,
    raw: file
  };
};

/**
 * Flattens `moduleWiseTransactionDetails` into display groups, one per row that
 * actually has attachments, so a view can show which line each file belongs to
 * instead of one undifferentiated pile.
 *
 * Row attachments belong to the accounting service, hence the default base.
 *
 * @returns {Array<{ rowLabel: string, serialNo: number, files: object[] }>}
 */
export const groupAttachmentsByRow = (details = [], baseUrl = ACCOUNTING_BASE_URL) =>
  (details ?? [])
    .map((row, index) => ({
      serialNo: row?.serialNo ?? index + 1,
      rowLabel: `Row ${row?.serialNo ?? index + 1}`,
      files: (row?.attachments ?? []).map((file) =>
        normalizeAttachment(file, baseUrl)
      )
    }))
    .filter((group) => group.files.length > 0);
