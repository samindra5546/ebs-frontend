// --- third-party packages ---
import React from 'react';

// --- local ---
import CommonModal from '../../common/CommonModal';
import MultiVoucherAttachment from './MultiVoucherAttachment';

const RowAttachmentModal = ({
  show,
  onClose,
  control,
  name,
  deletedIdsName,
  voucherRowsFieldName,
  newAttachmentIsIgnore = true,
  label = 'Attachments'
}) => {
  return (
    <CommonModal
      show={show}
      onClose={onClose}
      showCloseButton
      // Keyboard flow through the voucher row: Enter on the Attachment icon
      // opens this, Escape closes it again. Opt-in per-modal so no other
      // CommonModal consumer becomes Escape-dismissible. The backdrop stays
      // static, so a stray click outside still can't discard the row's files.
      closeOnEscape
      title={label}
      size="lg">
      <MultiVoucherAttachment
        control={control}
        name={name}
        deletedIdsName={deletedIdsName}
        voucherRowsFieldName={voucherRowsFieldName}
        // Voucher attachments start excluded from tax, like a new voucher row
        // (initialConfiguration.js) - the user ticks "Incl. Tax" to include.
        newAttachmentIsIgnore={newAttachmentIsIgnore}
        customStyle={{ minHeight: '150px' }}
      />
    </CommonModal>
  );
};

export default RowAttachmentModal;
