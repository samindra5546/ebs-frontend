import React from 'react';
import CommonModal from '../../common/CommonModal';
import MultiVoucherAttachment from './MultiVoucherAttachment';

const RowAttachmentModal = ({
  show,
  onClose,
  control,
  name,
  deletedIdsName,
  voucherRowsFieldName,
  label = 'Attachments'
}) => {
  return (
    <CommonModal
      show={show}
      onClose={onClose}
      showCloseButton
      title={label}
      size="lg">
      <MultiVoucherAttachment
        control={control}
        name={name}
        deletedIdsName={deletedIdsName}
        voucherRowsFieldName={voucherRowsFieldName}
        customStyle={{ minHeight: '150px' }}
      />
    </CommonModal>
  );
};

export default RowAttachmentModal;
