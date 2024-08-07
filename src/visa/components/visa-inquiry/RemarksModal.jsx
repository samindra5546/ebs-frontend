import React from 'react';
import CustomModal from '../../../shared/components/CustomModal';

const RemarksModal = ({ showModal, setShowModal, modalData }) => {
  return (
    <CustomModal
      showModal={showModal}
      onClose={() => setShowModal(false)}
      title="Remarks">
      <div className="border border-2 rounded-3 p-2 modal-data-class">
        {modalData}
      </div>
    </CustomModal>
  );
};

export default RemarksModal;
