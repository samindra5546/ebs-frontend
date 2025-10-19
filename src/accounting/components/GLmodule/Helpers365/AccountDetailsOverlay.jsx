import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Card } from 'react-bootstrap';
import { useFormContext } from 'react-hook-form';
import { AiOutlineClose } from 'react-icons/ai';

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

  const style = {
    position: 'absolute',
    top: targetRect.bottom + window.scrollY + 4,
    left: targetRect.left / 1.4,
    // position === 'right'
    // ? targetRect.right + window.scrollX + 10
    // : targetRect.left + window.scrollX,
    zIndex: 9999,
    maxWidth: '35%'
  };

  console.log(style);

  return ReactDOM.createPortal(
    <div ref={overlayRef} style={style}>
      <Card className="">
        <div className="bg-primary rounded-3 text-white p-3 d-flex justify-content-between align-items-center">
          Account Details
          {/* <span style={{ cursor: 'pointer' }} onClick={() => onClose?.()}>
            ✖
          </span> */}
          <AiOutlineClose
            className="p-0"
            size={16}
            color="#f0f0f0"
            style={{ cursor: 'pointer' }}
            onClick={() => onClose?.()}
          />
        </div>
        <Card.Body style={{ padding: '0.75rem' }} className="d-flex gap-3">
          {fields.map((f) => (
            <div key={f.name} className="mb-2">
              <label className="form-label">{f.label}</label>
              <input
                type={f.type || 'text'}
                className="form-control form-control-sm"
                value={getValues(f.name) || ''}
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

