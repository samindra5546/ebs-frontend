import React, { useEffect, useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { BsExclamationTriangleFill } from 'react-icons/bs';
import CommonModal from '../../components/common/CommonModal';

const ReverseEntryModal = ({
  show = false,
  voucher = {},
  isLoading = false,
  onClose = () => null,
  onConfirm = () => null
}) => {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');

  useEffect(() => {
    if (show) {
      setReason('');
      setReasonError('');
    }
  }, [show]);

  const handleClose = () => {
    onClose();
  };

  const handleConfirm = () => {
    if (!reason.trim()) {
      setReasonError('Reason is required.');
      return;
    }
    onConfirm(reason.trim(), voucher);
  };

  return (
    <CommonModal
      show={show}
      onClose={handleClose}
      size="lg"
      showCloseButton
      title="Reverse Entry">
      <Alert
        variant="warning"
        className="d-flex align-items-start gap-2 mb-4">
        <BsExclamationTriangleFill size={18} className="mt-1 flex-shrink-0" />
        <div>
          <strong>Warning:</strong> This will create a reversal entry with
          opposite debit/credit amounts to cancel this transaction.
        </div>
      </Alert>

      <Form.Group>
        <Form.Label>
          Reason/Comment for Reversal: <span className="text-danger">*</span>
        </Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          placeholder="Duplicate Entry"
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (e.target.value.trim()) setReasonError('');
          }}
          isInvalid={!!reasonError}
        />
        <Form.Control.Feedback type="invalid">
          {reasonError}
        </Form.Control.Feedback>
        <Form.Text muted>
          This reason will be saved and displayed with the reversal.
        </Form.Text>
      </Form.Group>

      <div className="d-flex justify-content-end gap-2 mt-4">
        <Button
          type="button"
          variant="danger"
          disabled={isLoading}
          onClick={handleClose}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="success"
          disabled={!reason.trim() || isLoading}
          onClick={handleConfirm}>
          {isLoading ? 'Creating...' : 'Create Reversal'}
        </Button>
      </div>
    </CommonModal>
  );
};

export default ReverseEntryModal;
