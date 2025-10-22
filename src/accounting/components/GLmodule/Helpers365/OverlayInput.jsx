import React, { useRef, useState } from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import OverlayContainer from './OverlayContainer';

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
        title={overlayFieldValue || 'Auto-fill'}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center'
        }}>
        <textarea
          ref={overlayInputFieldRef}
          className="form-control"
          style={{
            paddingRight: '1.75rem',
            maxWidth: '200px',
            maxHeight: '2.75rem',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word'
          }}
          value={overlayFieldValue}
          placeholder={'Auto-fill'}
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
              right: '0.85rem',
              cursor: 'pointer',
              color: '#000'
            }}
          />
        )}
      </div>

      {activeOverlayIndex && (
        <OverlayContainer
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

