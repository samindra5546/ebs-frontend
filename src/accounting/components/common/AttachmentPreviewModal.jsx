import React from 'react';
import CommonModal from './CommonModal';

// Thin shared image/pdf viewer for an already-uploaded (existing) attachment -
// used by the row-wise attachment tile (batch and single voucher); url/kind
// come from useAttachmentPreview.
const AttachmentPreviewModal = ({ show, onClose, url, kind }) => (
  <CommonModal show={show} onClose={onClose} showCloseButton size="md" >
    {kind === 'pdf' ? (
      <embed
        src={url}
        type="application/pdf"
        style={{ width: '100%', height: '75vh' }}
      />
    ) : (
      <img src={url} alt="" className="w-100" style={{ objectFit: 'contain' }} />
    )}
  </CommonModal>
);

export default AttachmentPreviewModal;
