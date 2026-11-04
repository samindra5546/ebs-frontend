// --- third-party packages ---
import { useState } from 'react';
import { BsEye } from 'react-icons/bs';

// --- other modules ---
import RequisitionViewModal from '@requisition/components/requisition-view/RequisitionViewModal';

// --- local ---
import styles from './VoucherHeader.module.css';

/**
 * Button beside the Requisition field: opens the picked requisition's View
 * screen in a modal, where it can also be printed or downloaded as PDF.
 * Disabled until a requisition is picked. Whether it renders at all
 * (permission) is the caller's decision.
 */
export default function RequisitionViewAction({ requisitionId }) {
  const [show, setShow] = useState(false);

  const label = requisitionId
    ? 'View requisition'
    : 'Select a requisition to view it';

  return (
    <>
      <button
        type="button"
        className={styles['field-action-btn']}
        disabled={!requisitionId}
        onClick={() => setShow(true)}
        aria-label={label}
        title={label}
        data-testid="field-requisitionId-view">
        <BsEye size={16} aria-hidden="true" />
      </button>

      <RequisitionViewModal
        show={show}
        onClose={() => setShow(false)}
        requisitionId={requisitionId}
      />
    </>
  );
}
