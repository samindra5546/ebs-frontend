import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Card } from 'react-bootstrap';
import { useFormContext } from 'react-hook-form';
import { AiOutlineClose } from 'react-icons/ai';
import CommonInputFields from '../../common/CommonInputFields';
import './__common_styles_365.css';

const OverlayContainer = ({
  targetRef,
  index,
  onClose,
  fields = [],
  position = 'right',
  // getValues,
  // setValue,
  control,
  errors
}) => {
  const overlayRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        overlayRef.current &&
        !overlayRef.current.contains(event.target) &&
        !targetRef.current.contains(event.target)
      ) {
        onClose?.();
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
    zIndex: 100,
    maxWidth: '550px'
  };

  return ReactDOM.createPortal(
    <div ref={overlayRef} style={style}>
      <Card className="custom-overlay-card rounded-3">
        <div className="bg-primary rounded-3 text-white p-2 d-flex justify-content-between align-items-center">
          Account Details {`[${index + 1}]`}
          <AiOutlineClose
            className="p-0"
            size={16}
            color="#f0f0f0"
            style={{ cursor: 'pointer' }}
            onClick={() => onClose?.()}
          />
        </div>
        <Card.Body
          // style={{ padding: '0.75rem', width: '490px', overflow: 'auto' }}
          // className="d-flex gap-3"

          className="d-grid gap-2 p-2"
          style={{
            width: '100%',
            maxWidth: '550px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))'
          }}>
          {fields.map((f) => (
            <div
              key={f.name}
              // style={{ width: '100%', border: '1px solid red' }}
              >
              {/* <label className="form-label">{f.label}</label>
              <input
                type={f.type || 'text'}
                className="form-control form-control-sm"
                value={getValues(f.name) || ''}
                onChange={(e) => setValue(f.name, e.target.value)}
              /> */}
              <CommonInputFields
                errors={errors}
                control={control}
                type={f?.type}
                name={f?.name}
                label={f?.label}
                placeholder={f?.placeholder}
                disabled={f?.disabled}
                required={f?.required}
                floatingLabel={true}
                noBottomMargin={true}
                {...(f?.type === 'searchableDropdown' && {
                  labelKey: f?.dataLabel,
                  valueKey: f?.dataValue,
                  options: f?.options,
                  isClearable: true,
                  onChangeHandler: (data) => console.log(data)
                })}
              />
            </div>
          ))}
        </Card.Body>
      </Card>
    </div>,
    document.body
  );
};

export default OverlayContainer;

