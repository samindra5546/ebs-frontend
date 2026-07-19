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

// Shared human-readable size formatter - used for both newly-picked files
// (MultiVoucherAttachment.jsx) and already-uploaded ones (AttachmentTile.jsx),
// so both render the "1.24 MB" style consistently off the same raw byte count.
export const formatFileSize = (bytes) => {
  if (!bytes) return '';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const v = (bytes / Math.pow(1024, i)).toFixed(2);
  return `${v} ${['B', 'KB', 'MB', 'GB'][i]}`;
};

// Sum of every attached file's raw byte size across a voucher's rows -
// shared by the submit-time validation (MultiVoucher365.jsx) and the
// per-voucher "space left" indicator (MultiVoucherAttachment.jsx). In edit
// mode, existing (already-uploaded) attachments count toward this total too
// - the cap is "everything attached to this voucher", not just what's newly
// picked - so the indicator is prefilled with whatever's already on the
// server, and shrinks back down as soon as an existing attachment is
// removed (it's spliced out of `attachment` immediately, so the next call
// here simply no longer sees it). New files read their size from the real
// File object; existing ones carry it as a plain `size` (bytes) field from
// the backend.
export const sumRowsAttachmentBytes = (rows = []) =>
  (rows ?? []).reduce(
    (sum, row) =>
      sum +
      (row?.attachment ?? []).reduce(
        (rowSum, att) =>
          rowSum + (att?.isExisting ? att?.size || 0 : att?.file?.size || 0),
        0
      ),
    0
  );
