import { formatFileSize } from '@/accounting/components/GLmodule/Helpers365/batchVoucherConfig';
import { getFileExtension } from '@/constants/allowedFileTypes';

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
 * @returns {{id, url, name, sizeLabel, ext, isIgnore, raw}}
 */
export const normalizeAttachment = (file = {}) => {
  // Row shape gives a whole URL; requisition shape gives the two halves.
  const url =
    file?.fileUrl ||
    (file?.baseUrl && file?.filePath
      ? `${file.baseUrl}/${file.filePath}`
      : file?.filePath || '');

  // Row attachments carry no fileName, so fall back to the URL's last segment.
  // NOTE: for row attachments that segment is the stored GUID
  // (`de04b945-….pdf`), not what the user uploaded - readable, but not their
  // filename. The backend would need to return `fileName` to fix that
  // properly; until then the extension at least stays correct.
  const name =
    file?.fileName || url?.split('/')?.pop()?.split('?')?.[0] || 'Attachment';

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
 * @returns {Array<{ rowLabel: string, serialNo: number, files: object[] }>}
 */
export const groupAttachmentsByRow = (details = []) =>
  (details ?? [])
    .map((row, index) => ({
      serialNo: row?.serialNo ?? index + 1,
      rowLabel: `Row ${row?.serialNo ?? index + 1}`,
      files: (row?.attachments ?? []).map(normalizeAttachment)
    }))
    .filter((group) => group.files.length > 0);
