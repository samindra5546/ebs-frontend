import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { Button, Card } from 'react-bootstrap';
import { AiOutlineCheck } from 'react-icons/ai';
import CommonInputFields from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import { BiSearch } from 'react-icons/bi';

import './__common_styles_365.css';

const OverlayContainer = ({
  targetRef,
  onClose,
  fields = [],
  // position = 'right',
  // getValues,
  // setValue,
  control,
  errors,
  label = 'Details',
  autoCompleteSearchModalHandler = () => null
}) => {
  const overlayRef = useRef(null);
  const [showModal, setShowModal] = useState(false);
  const [subFieldRef, setSubFieldRef] = useState(null);

  // useEffect(() => {
  //   const handleClickOutside = (event) => {
  //     if (
  //       overlayRef.current &&
  //       !overlayRef.current.contains(event.target) &&
  //       !targetRef.current.contains(event.target)
  //     ) {
  //       onClose?.();
  //     }
  //   };
  //   document.addEventListener('mousedown', handleClickOutside);
  //   return () => document.removeEventListener('mousedown', handleClickOutside);
  // }, [onClose, targetRef]);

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
        <div className="custom-overlay-card-header">
          <span>{`${label}`}</span>
          <Button className="px-2 py-0" onClick={() => onClose?.()}>
            <AiOutlineCheck size={20} />
          </Button>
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
              style={{
                gridColumn: f?.type === 'textarea' ? '1 / -1' : 'auto'
                // border: '1px solid red'
              }}
              // style={{ width: '100%' }}
            >
              {
                <div className="position-relative">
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
                    nestedData={true}
                    {...(f?.type === 'autocomplete' && {
                      dataLabel: 'accountNo',
                      dataValue: 'accountNo',
                      options: f?.options,
                      onPasteAutoFill: true,
                      getSelectedValue: (data) => f?.handler(data, f)
                    })}
                    {...(f?.type === 'searchableDropdown' && {
                      labelKey: f?.dataLabel,
                      valueKey: f?.dataValue,
                      options: f?.options,
                      readOnly: f?.disabled,
                      asyncOptionsUrl: f?.asyncOptionsUrl,
                      isClearable: true,
                      onChangeHandler: (data) => f?.handler(data, f)
                    })}
                    {...(f?.type === 'datePicker' && {
                      canEdit: true // allow keyboard input
                      //   weekEnds: !yearInfo?.data?.weekendTransAllowed
                      //     ? yearInfo?.data?.weekends
                      //     : '',
                      //   holidays: !yearInfo?.data?.holidayTransAllowed
                      //     ? yearInfo?.data?.holidays
                      // : '',
                      //   min: fnMinValueDate(yearInfo?.data),
                      // max: new Date()
                    })}
                  />
                  {f?.type === 'autocomplete' && (
                    <Button
                      className="position-absolute p-2 custom-btn-bg"
                      variant="outline-primary"
                      style={{ right: 0, bottom: 0 }}>
                      <BiSearch
                        size={25}
                        onClick={() => {
                          setShowModal(true);
                          setSubFieldRef(f);
                        }}
                      />
                    </Button>
                  )}
                </div>
              }
            </div>
          ))}

          <SearchModal
            show={showModal}
            onClose={() => setShowModal(false)}
            criteria={'c'}
            size={'lg'}
            getItemFromParentGlTable={(data) =>
              autoCompleteSearchModalHandler(data, subFieldRef)
            }
            status={true}
            hasScrollAnimation={false}
            customQuery="&isReconGL="
          />
        </Card.Body>
      </Card>
    </div>,
    document.body
  );
};

export default OverlayContainer;

