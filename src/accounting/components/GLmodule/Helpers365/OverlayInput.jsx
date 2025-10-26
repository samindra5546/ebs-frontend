import React, { useRef, useState } from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import OverlayContainer from './OverlayContainer';

const OverlayInput = ({
  control,
  errors,
  fieldIndex,
  getValues,
  resetField,
  subFields = [],
  ...props
}) => {
  const [overlayFieldValue, setOverlayFieldValue] = useState('');
  const [activeOverlayIndex, setActiveOverlayIndex] = useState(false);
  const overlayInputFieldRef = useRef(null);

  const displayValue = () =>
    (subFields || [])
      .map((field) => {
        return field?.displayFieldNameKey
          ? getValues(field?.displayFieldNameKey)
          : null;
      })
      .filter(Boolean)
      .join(' > ') || '';

  const placeholderText = () =>
    (subFields || [])
      .map((field) => field?.label)
      ?.filter((item) => item !== 'Account Number' && Boolean)
      // .filter(Boolean)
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
          // className="form-control"
          style={{
            paddingRight: '1.75rem',
            paddingLeft: '7px',
            maxWidth: '200px',
            minHeight: '2.5rem',
            border: '1px solid var(--primary)',
            position: 'relative',
            borderRadius: '0.625rem'

            // whiteSpace: 'pre-wrap',
            // wordWrap: 'break-word',
            // resize: 'vertical',
            // lineHeight: '1.25',
          }}
          value={overlayFieldValue}
          placeholder={placeholderText()}
          onChange={(e) => {
            return;
            // setOverlayFieldValue(e.target.value);
          }}
          // onFocus={() => setActiveOverlayIndex(1)}
          onClick={() => setActiveOverlayIndex(true)}
        />

        {overlayFieldValue && (
          <AiOutlineClose
            size={16}
            onClick={() => {
              setOverlayFieldValue('');
              subFields?.map((field) => {
                resetField(field?.name, null);
                if (
                  field?.type === 'searchableDropdown' ||
                  field?.type === 'autocomplete'
                ) {
                  resetField(field?.displayFieldNameKey, '');
                }
              });
            }}
            style={{
              position: 'absolute',
              right: '0.65rem',
              cursor: 'pointer',
              color: '#000'
              // border: '1px solid red'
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
          {...props}
        />
      )}
    </>
  );
};

export default OverlayInput;

