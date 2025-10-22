import React, { useRef, useState } from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import AccountDetailsOverlay from './AccountDetailsOverlay';

const OverlayInput = ({
  control,
  errors,
  fieldIndex,
  getValues,
  resetField,
  subFields = []
}) => {
  const [overlayFieldValue, setOverlayFieldValue] = useState('');
  const [activeOverlayIndex, setActiveOverlayIndex] = useState(false);
  const overlayInputFieldRef = useRef(null);

  const displayValue = () =>
    (subFields || [])
      .map((field) => getValues(field?.name))
      .filter(Boolean)
      .join(' > ') || '';

  return (
    <>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center'
        }}>
        <input
          ref={overlayInputFieldRef}
          className="form-control"
          style={{ paddingRight: '1.75rem' }}
          value={overlayFieldValue}
          placeholder={fieldIndex}
          onChange={(e) => {
            return;
            // setOverlayFieldValue(e.target.value);
          }}
          // onFocus={() => setActiveOverlayIndex(1)}
          onClick={() => setActiveOverlayIndex(true)}
        />
        {overlayFieldValue && (
          <AiOutlineClose
            onClick={() => {
              setOverlayFieldValue('');
              subFields?.map((field) => resetField(field?.name));
            }}
            style={{
              position: 'absolute',
              right: '8px',
              cursor: 'pointer',
              color: '#000'
            }}
          />
        )}
      </div>

      {activeOverlayIndex && (
        <AccountDetailsOverlay
          targetRef={overlayInputFieldRef}
          index={fieldIndex}
          onClose={() => {
            setOverlayFieldValue(displayValue());
            setActiveOverlayIndex(false);
          }}
          fields={subFields}
          control={control}
          errors={errors}
        />
      )}
    </>
  );
};

export default OverlayInput;

