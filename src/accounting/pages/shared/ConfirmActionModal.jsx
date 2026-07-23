import React, { useState } from 'react';
import CommonModal from '../../components/common/CommonModal';
import { Button, Form } from 'react-bootstrap';

const ConfirmActionModal = ({
  voucher = {},
  show = false,
  onClose = () => null,
  cancelCallBack = () => null,
  confirmCallBack = () => null,
  // multipurpose overrides — when omitted, falls back to tax-specific defaults
  title,
  description,
  bulletPoints,
  bgColor,
  confirmLabel,
  confirmVariant,
  requiresReason = false
}) => {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');

  const reset = () => {
    setReason('');
    setReasonError('');
  };

  const handleConfirm = () => {
    if (requiresReason && !reason.trim()) {
      setReasonError('Reason is required.');
      return;
    }
    confirmCallBack(requiresReason ? reason.trim() : undefined);
    reset();
  };

  // Backward-compat defaults for existing tax use case
  const isPartial = !voucher?.isIgnore && voucher?.isPartialIgnore;

  const resolvedTitle =
    title ??
    (voucher?.isIgnore
      ? 'Re-include in Tax Accounting?'
      : isPartial
        ? 'Exclude Entire Voucher from Tax Accounting?'
        : 'Exclude from Tax Accounting?');

  const resolvedDescription = description ?? (
    <>
      Voucher <strong>{voucher?.documentNumber}</strong> is currently{' '}
      <strong>
        {voucher?.isIgnore
          ? 'excluded from'
          : isPartial
            ? 'partially excluded from'
            : 'included in'}
      </strong>{' '}
      Tax Accounting.
    </>
  );

  const resolvedBulletPoints =
    bulletPoints ??
    (voucher?.isIgnore
      ? [
          'This voucher will be re-included in Tax Accounting records.',
          'It will appear in both Management and Tax Accounting reports.'
        ]
      : isPartial
        ? [
            'Only some transaction rows of this voucher are currently excluded from Tax Accounting.',
            'Confirming will exclude the entire voucher, including the rows that are currently included.',
            'To change individual rows instead, edit the voucher.'
          ]
        : [
            'This voucher will be excluded from Tax Accounting.',
            'It will only appear in Management Accounting.',
            'You can re-include it before posting from this list.'
          ]);

  const resolvedBgColor =
    bgColor ??
    (voucher?.isIgnore
      ? 'rgb(227, 241, 232)'
      : isPartial
        ? 'rgb(253, 244, 224)'
        : 'rgb(247, 229, 229)');

  const resolvedConfirmLabel =
    confirmLabel ??
    (voucher?.isIgnore
      ? 'Re-include in Tax'
      : isPartial
        ? 'Exclude Entire Voucher'
        : 'Exclude from Tax');

  const resolvedConfirmVariant = confirmVariant ?? 'outline-success';

  return (
    <CommonModal
      show={show}
      onClose={() => {
        reset();
        onClose();
      }}
      size={'lg'}>
      <div className="card">
        <h4 className="card-header">{resolvedTitle}</h4>

        <div className="card-body">
          <div className="card-title text-muted">{resolvedDescription}</div>

          {resolvedBulletPoints?.length > 0 && (
            <div
              className="card-text fs-5 mt-3 p-3"
              style={{
                borderRadius: '0.625rem',
                backgroundColor: resolvedBgColor
              }}>
              <ul>
                {resolvedBulletPoints.map((point, i) => (
                  <li
                    key={i}
                    style={{ listStyleType: 'disc', marginLeft: '1.5rem' }}>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {requiresReason && (
        <Form.Group className="mt-3">
          <Form.Label>
            Reason / Comment <span className="text-danger">*</span>
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            placeholder="Enter reason..."
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (e.target.value.trim()) setReasonError('');
            }}
            style={reasonError ? { borderColor: 'var(--danger)' } : {}}
          />
          {reasonError && (
            <div className="text-danger mt-1" style={{ fontSize: '0.875em' }}>
              {reasonError}
            </div>
          )}
        </Form.Group>
      )}

      <div className="d-flex justify-content-end mt-3">
        <Button
          type="button"
          variant="outline-danger"
          className="me-2"
          onClick={() => {
            reset();
            cancelCallBack();
          }}>
          Cancel
        </Button>
        <Button
          type="button"
          variant={resolvedConfirmVariant}
          onClick={handleConfirm}>
          {resolvedConfirmLabel}
        </Button>
      </div>
    </CommonModal>
  );
};

export default ConfirmActionModal;
