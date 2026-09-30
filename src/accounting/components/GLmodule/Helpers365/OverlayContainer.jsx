// --- third-party packages ---
import React, { useEffect, useRef, useState } from 'react';
import { Button, Card } from 'react-bootstrap';
import ReactDOM from 'react-dom';
import { AiOutlineCheck } from 'react-icons/ai';
import { BiSearch } from 'react-icons/bi';

// --- @accounting module ---
import { getTabbables, focusCycle } from '@accounting/utils/focusUtils';

// --- local ---
import CommonInputFields from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import './__common_styles_365.css';

// `onClose` is called with a reason so the caller (OverlayInput) can decide
// where focus should land afterwards. Existing callers that declare
// `onClose={() => ...}` simply ignore the argument, so this stays backward
// compatible.
// One source for the popup's width: the wrapper, the scrolling body and the
// arrow's right-edge clamp all read it, and they drifted apart when it was
// three literals.
const POPUP_WIDTH = 600;

export const CLOSE_REASON = {
  // ✓ button or Enter - commit the fields and move on to the next cell.
  CONFIRM: 'confirm',
  // Escape - abandon, put focus back on the cell it came from.
  ESCAPE: 'escape'
};

const OverlayContainer = ({
  targetRef,
  onClose,
  fields = [],
  control,
  errors,
  label = 'Details',
  autoCompleteSearchModalHandler = () => null,
  // Portalled to <body>, so specs look it up from the page, not the row.
  testId = 'account-details-popup'
}) => {
  const overlayRef = useRef(null);
  const bodyRef = useRef(null);
  const hasAutoFocusedRef = useRef(false);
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

  // Move focus into the popup's first field as soon as it actually renders.
  //
  // This portals into document.body - a DOM sibling AFTER #root - so Tab can
  // never reach in here from the anchor cell; without this the fields are
  // visible but unreachable by keyboard.
  //
  // Two non-obvious constraints:
  //  1. It has to be keyed on `rect`, because the first render returns null
  //     (rect is only known after the effect above runs), so there is no DOM
  //     to focus yet on mount.
  //  2. `rect` is also refreshed on every scroll/resize event, so it needs the
  //     `hasAutoFocusedRef` latch - otherwise scrolling the accordion would
  //     keep yanking focus back into the popup mid-typing.
  //
  // Scoped to `bodyRef` (the field grid), not the whole card, so it targets
  // the first real input rather than the ✓ button that precedes it in the
  // header's DOM order.
  useEffect(() => {
    if (!rect || hasAutoFocusedRef.current) return;
    const [firstField] = getTabbables(bodyRef.current);
    if (!firstField) return;
    hasAutoFocusedRef.current = true;
    firstField.focus();
  }, [rect]);

  if (!rect) return null;

  // The popup is a committed editing surface: while it's open, Tab cycles
  // *within* it and you leave deliberately - Enter to save, Escape to abandon.
  // (Tab must not walk out into the row, otherwise focus would land in browser
  // chrome: nothing inside #root follows a body-level portal.)
  const handleKeyDown = (event) => {
    // A react-select field (e.g. S / C / E) renders its own dropdown menu
    // under `.select__menu` (portalled to document.body, same as this popup).
    // While that menu is open, react-select owns Escape/Enter itself - it
    // already closes just its own menu on Escape and picks the highlighted
    // option on Enter. Without this check, our own handlers below fired on
    // the SAME keypress: a single Escape closed the react-select menu AND
    // the whole popup at once, which reads as the popup randomly vanishing
    // mid-selection instead of backing out one level at a time.
    if (document.querySelector('.select__menu')) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onClose?.(CLOSE_REASON.ESCAPE);
      return;
    }

    if (event.key === 'Enter') {
      // A textarea subfield also owns Enter (newline).
      if (event.target?.tagName === 'TEXTAREA') return;

      event.preventDefault();
      event.stopPropagation();
      onClose?.(CLOSE_REASON.CONFIRM);
      return;
    }

    if (event.key !== 'Tab') return;

    const items = getTabbables(overlayRef.current);
    if (!items.length) return;

    // Always drive the cycle ourselves rather than only intercepting the
    // first/last boundary. The boundary approach leaked: react-select renders a
    // proxy <input> that matches the tabbable selector but cannot actually take
    // focus, so it looked like the last item, the boundary test never matched
    // its real neighbour, and the browser's default Tab escaped to <body>.
    // focusCycle verifies each landing and skips anything that refuses focus.
    event.preventDefault();
    focusCycle(items, items.indexOf(event.target), event.shiftKey ? -1 : 1);
  };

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
    // An explicit width, not just a cap: `position: fixed` with maxWidth alone
    // shrink-wraps to content, so the popup was only ever as wide as its
    // widest field needed - the 600px never took effect. maxWidth now only
    // guards against a viewport narrower than the popup.
    width: POPUP_WIDTH,
    maxWidth: 'calc(100vw - 1rem)',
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
    // Was hardcoded 550 - a stale copy of the old popup width, which clamped
    // the arrow short of the right edge once the popup grew.
    POPUP_WIDTH - ARROW_EDGE_MARGIN
  );
  const arrowStyle = {
    position: 'absolute',
    left: arrowLeft - ARROW_SIZE,
    width: 0,
    height: 0,
    borderLeft: `${ARROW_SIZE}px solid transparent`,
    borderRight: `${ARROW_SIZE}px solid transparent`,
    ...(openUp
      ? {
          bottom: -ARROW_SIZE,
          borderTop: `${ARROW_SIZE}px solid var(--card-bg)`
        }
      : {
          top: -ARROW_SIZE,
          borderBottom: `${ARROW_SIZE}px solid var(--primary)`
        })
  };

  return ReactDOM.createPortal(
    // Keydown is captured on the wrapper (not a child input) so it applies to
    // every field inside, including react-select's own search input.
    <div
      ref={overlayRef}
      style={style}
      onKeyDown={handleKeyDown}
      data-testid={testId}>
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
          <Button
            type="button"
            className="px-2 py-0"
            title="Confirm"
            aria-label="Confirm details"
            data-testid={`${testId}-confirm`}
            onClick={() => onClose?.(CLOSE_REASON.CONFIRM)}>
            <AiOutlineCheck size={20} />
          </Button>
        </div>

        <Card.Body
          // style={{ padding: '0.75rem', width: '490px', overflow: 'auto' }}
          // className="d-flex gap-3"

          ref={bodyRef}
          className="d-grid gap-2 p-2"
          style={{
            width: '100%',
            maxWidth: POPUP_WIDTH,
            display: 'grid',
            // Fixed 3 columns rather than auto-fit: a field marked fullWidth
            // spans '1 / -1', and with auto-fit the track count varies with the
            // container width, so "the rest in 3 columns" would not hold.
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            overflowY: 'auto',
            // Per-axis overflow spec quirk: leaving overflow-x at its default
            // 'visible' while overflow-y is 'auto' silently promotes X to
            // 'auto' too (see css-layout-viewport-gotchas.md #3) - the
            // vertical scrollbar then eats into the content width, so the
            // 3-column field grid (already near the POPUP_WIDTH cap) no longer
            // fits and a horizontal scrollbar appears as well. Pin X shut.
            overflowX: 'hidden',
            minHeight: 0
          }}>
          {/* `hidden` fields stay in `fields` so OverlayInput can still read
              their displayFieldNameKey for the row summary and the clear-all
              reset - they just render nothing. */}
          {fields
            ?.filter((f) => !f?.hidden)
            ?.map((f) => (
              <div
                key={f.name}
                style={{
                  gridColumn:
                    f?.fullWidth || f?.type === 'textarea' ? '1 / -1' : 'auto'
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
                        // Data-entry flow: picking an account with Enter should
                        // carry straight on to the next field in this popup.
                        // Scoped here rather than in AutoComplete's default so
                        // the ~20 other autocomplete screens are unaffected.
                        advanceFocusOnSelect: true,
                        getSelectedValue: (data) => f?.handler(data, f)
                      })}
                      {...(f?.type === 'searchableDropdown' && {
                        labelKey: f?.dataLabel,
                        valueKey: f?.dataValue,
                        // Default 200px truncated "Name (Account Number)" mid
                        // word; per-field overridable if one ever needs more.
                        optionMaxWidth: f?.optionMaxWidth ?? '400px',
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
