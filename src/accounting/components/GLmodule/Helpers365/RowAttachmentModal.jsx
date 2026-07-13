import React from 'react';
import CommonModal from '../../common/CommonModal';
import MultiVoucherAttachment from './MultiVoucherAttachment';

const RowAttachmentModal = ({
  show,
  onClose,
  control,
  name,
  label = 'Attachments'
}) => {
  return (
    <CommonModal show={show} onClose={onClose} showCloseButton title={label}>
      <MultiVoucherAttachment
        control={control}
        name={name}
        customStyle={{ minHeight: '150px' }}
      />
    </CommonModal>
  );
};

export default RowAttachmentModal;
