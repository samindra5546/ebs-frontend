// Central, tweakable limits for the batch voucher (MultiVoucher365) feature.
// Change values here rather than hunting for magic numbers across files.

export const MAX_VOUCHERS_PER_BATCH = 50;

export const MAX_FILE_SIZE_MB = 5; // per individual file
export const MAX_VOUCHER_ATTACHMENT_SIZE_MB = 10; // sum of all rows within one voucher
export const MAX_BATCH_ATTACHMENT_SIZE_MB = 100; // sum across every voucher in the batch

export const ALLOWED_ATTACHMENT_TYPES = {
  'image/*': ['.png', '.gif', '.jpeg', '.jpg', '.svg'],
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
    '.xlsx'
  ],
  'application/vnd.ms-excel': ['.xls', '.xlt', '.xlm', '.xla', '.xlc', '.xlw'],
  'text/csv': ['.csv', '.tsv']
};

export const bytesToMB = (bytes) => bytes / (1024 * 1024);
export const mbToBytes = (mb) => mb * 1024 * 1024;

// Sum of every attached file's raw byte size across a voucher's rows -
// shared by the submit-time validation (MultiVoucher365.jsx) and the
// per-voucher "space left" indicator (MultiVoucherAttachment.jsx). Existing
// (already-uploaded, edit-mode) attachments never count toward the upload
// caps - they're not being re-uploaded - so they're explicitly excluded
// rather than relying on them just happening to lack a `.file`.
export const sumRowsAttachmentBytes = (rows = []) =>
  (rows ?? []).reduce(
    (sum, row) =>
      sum +
      (row?.attachment ?? []).reduce(
        (rowSum, att) =>
          rowSum + (!att?.isExisting ? att?.file?.size || 0 : 0),
        0
      ),
    0
  );
