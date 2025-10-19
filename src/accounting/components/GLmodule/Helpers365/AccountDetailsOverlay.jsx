import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Card } from 'react-bootstrap';
import { useFormContext } from 'react-hook-form';

const AccountDetailsOverlay = ({
  targetRef,
  index,
  onClose,
  fields = [],
  position = 'right',
  getValues,
  setValue
}) => {
  const overlayRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        overlayRef.current &&
        !overlayRef.current.contains(event.target) &&
        !targetRef.current.contains(event.target)
      ) {
        onClose?.(); // ✅ safe optional call
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose, targetRef]);

  if (!targetRef?.current) return null;

  const targetRect = targetRef.current.getBoundingClientRect();

  console.log(targetRef);

  const style = {
    position: 'absolute',
    top: targetRect.bottom + window.scrollY + 4,
    left:
      position === 'right'
        ? targetRect.right + window.scrollX + 10
        : targetRect.left + window.scrollX,
    zIndex: 9999,
    width: '40%'
  };

  return ReactDOM.createPortal(
    <div ref={overlayRef} style={style}>
      <Card className="shadow-lg border border-primary rounded-3">
        <Card.Header
          className="bg-primary text-white d-flex justify-content-between align-items-center"
          style={{ fontSize: '0.9rem' }}>
          Account Details
          <span style={{ cursor: 'pointer' }} onClick={() => onClose?.()}>
            ✖
          </span>
        </Card.Header>
        <Card.Body style={{ padding: '0.75rem' }}>
          {fields.map((f) => (
            <div key={f.name} className="mb-2">
              <label
                className="form-label"
                style={{ fontSize: '0.8rem', fontWeight: 500 }}>
                {f.label}
              </label>
              <input
                type={f.type || 'text'}
                className="form-control form-control-sm"
                value={getValues(f.name) || ''} // ✅ use correct field path
                onChange={(e) => setValue(f.name, e.target.value)}
              />
            </div>
          ))}
        </Card.Body>
      </Card>
    </div>,
    document.body
  );
};

export default AccountDetailsOverlay;

