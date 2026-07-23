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
  control,
  errors,
  label = 'Details',
  autoCompleteSearchModalHandler = () => null
}) => {
  const overlayRef = useRef(null);
  // const [showModal, setShowModal] = useState(false);
  // const [subFieldRef, setSubFieldRef] = useState(null);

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

  // `position: fixed` (viewport-relative) instead of the previous `absolute`
  // + one-off getBoundingClientRect() + window.scrollY - that combination
  // only ever matched the target's position at the moment this component
  // mounted. Scrolling .multi-voucher-container (an inner overflow: auto box,
  // not the window) never changed window.scrollY, so the popup silently
  // drifted away from its input and could overlap unrelated content lower on
  // the page (e.g. the footer). Same fix recipe as CommonInputFields.jsx's
  // AutoComplete: track the rect in state, kept in sync via scroll (capture:
  // true, so nested scrollable ancestors fire it too, not just the window)
  // and resize listeners for as long as this popup is mounted.
  const [rect, setRect] = useState(null);

  useEffect(() => {
    const updateRect = () => {
      const nextRect = targetRef?.current?.getBoundingClientRect?.();
      if (nextRect) setRect(nextRect);
    };

    updateRect();
    window.addEventListener('scroll', updateRect, true);
    window.addEventListener('resize', updateRect);
    return () => {
      window.removeEventListener('scroll', updateRect, true);
      window.removeEventListener('resize', updateRect);
    };
  }, [targetRef]);

  if (!rect) return null;

  // Cap the popup so it can never run off the bottom (or top) of the
  // viewport - Card.Body scrolls internally instead once the field grid is
  // taller than the available space. Unlike SideBarMenuItem.jsx's flyout
  // (unknown/variable content length, so it always flips toward whichever
  // side has more room), this popup's content is a small, fairly fixed-size
  // field grid - flipping upward just because spaceAbove is numerically
  // larger than spaceBelow (even when spaceBelow already comfortably fits
  // everything) needlessly crams it into a smaller box and forces an
  // unnecessary scrollbar. Only flip up when space below genuinely isn't
  // enough AND space above is actually better.
  const MARGIN = 8;
  const COMFORTABLE_HEIGHT = 320; // roughly what the field grid needs to fit without scrolling
  const viewportHeight = window.innerHeight;
  const spaceBelow = viewportHeight - rect.bottom - MARGIN;
  const spaceAbove = rect.top - MARGIN;
  const openUp = spaceBelow < COMFORTABLE_HEIGHT && spaceAbove > spaceBelow;
  const maxHeight = Math.max(openUp ? spaceAbove : spaceBelow, 160);

  const popupLeft = rect.left / 1.4;

  const style = {
    position: 'fixed',
    left: popupLeft,
    top: openUp ? 'auto' : rect.bottom + 4,
    bottom: openUp ? viewportHeight - rect.top + 4 : 'auto',
    zIndex: 100,
    maxWidth: '550px',
    maxHeight,
    display: 'flex',
    flexDirection: 'column'
  };

  // Small pointer/arrow, like a tooltip, so it's visually obvious which
  // field this popup belongs to - especially useful now that it can open
  // either above or below depending on available space. Horizontally
  // aligned to the middle of the actual input (rect), not the popup's own
  // left edge (popupLeft is offset from rect.left by the /1.4 above), and
  // clamped so it can't render outside the card's own edges.
  const ARROW_SIZE = 8;
  const ARROW_EDGE_MARGIN = 16;
  const anchorCenter = rect.left + rect.width / 2 - popupLeft;
  const arrowLeft = Math.min(
    Math.max(anchorCenter, ARROW_EDGE_MARGIN),
    550 - ARROW_EDGE_MARGIN
  );
  const arrowStyle = {
    position: 'absolute',
    left: arrowLeft - ARROW_SIZE,
    width: 0,
    height: 0,
    borderLeft: `${ARROW_SIZE}px solid transparent`,
    borderRight: `${ARROW_SIZE}px solid transparent`,
    ...(openUp
      ? { bottom: -ARROW_SIZE, borderTop: `${ARROW_SIZE}px solid var(--card-bg)` }
      : { top: -ARROW_SIZE, borderBottom: `${ARROW_SIZE}px solid var(--primary)` })
  };

  return ReactDOM.createPortal(
    <div ref={overlayRef} style={style}>
      <Card
        className="custom-overlay-card rounded-3"
        style={{
          position: 'relative',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column'
        }}>
        <div style={arrowStyle} />
        <div className="custom-overlay-card-header" style={{ flexShrink: 0 }}>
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            overflowY: 'auto',
            // Per-axis overflow spec quirk: leaving overflow-x at its default
            // 'visible' while overflow-y is 'auto' silently promotes X to
            // 'auto' too (see css-layout-viewport-gotchas.md #3) - the
            // vertical scrollbar then eats into the content width, so the
            // 3-column field grid (already near the 550px cap) no longer
            // fits and a horizontal scrollbar appears as well. Pin X shut.
            overflowX: 'hidden',
            minHeight: 0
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
                  {/* {f?.type === 'autocomplete' && (
                    <Button
                      className="position-absolute p-2 custom-btn-bg"
                      variant="outline-success"
                      style={{ right: 0, bottom: 0 }}>
                      <BiSearch
                        size={25}
                        onClick={() => {
                          setShowModal(true);
                          setSubFieldRef(f);
                        }}
                      />
                    </Button>
                  )} */}
                </div>
              }
            </div>
          ))}

          {/* <SearchModal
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
          /> */}
        </Card.Body>
      </Card>
    </div>,
    document.body
  );
};

export default OverlayContainer;
