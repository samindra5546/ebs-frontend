// --- third-party packages ---
import { useEffect, useRef, useState } from 'react';
import { Overlay, Popover } from 'react-bootstrap';
import { MdInfoOutline } from 'react-icons/md';

/** How long the popover waits before closing once the pointer leaves. */
const CLOSE_DELAY_MS = 150;

/**
 * An (i) button that shows `children` in a popover - for explanations that
 * should not take up room on the page (user, 2026-10-26).
 *
 * Opens on hover and stays open while the pointer travels onto the popover,
 * so its content can hold buttons (DateFormatGuide's chips). A click or tap
 * opens it - never toggles, since hovering has usually opened it already -
 * focus opens it, and Escape, a click outside or leaving closes it.
 *
 * Three things here were each a real bug once:
 *  - `rootClose` treats a click on the (i) itself as "outside" and closed
 *    what that click opened, so `onHide` ignores clicks on the button;
 *  - pressing a button inside takes focus off the (i), so blur only closes
 *    when the pointer is not over the popover;
 *  - react-bootstrap leaves flipping OFF unless `flip` is passed, and a wide
 *    popover anchored by one edge got shoved into the screen's corner - so it
 *    is centred (`bottom`) and flips above when there is no room below.
 *
 * @param children  the content, or `(close) => content` when it needs to
 *                  close the popover itself (after a pick, say)
 * @param title     the popover's header line, optional
 * @param label     text beside the icon, optional - for an (i) whose meaning
 *                  the icon alone would not carry
 * @param ariaLabel the button's accessible name
 * @param tone      the icon's theme colour name ('info', 'success', ...)
 * @param tooltip   the button's native title, optional
 * @param maxWidth  CSS max-width of the popover (Bootstrap's own is 276px)
 * @param buttonStyle extra style on the button - e.g. a height to centre it
 *                  on an input beside it
 */
const InfoPopover = ({
  children,
  title,
  label,
  ariaLabel = 'More information',
  tone = 'info',
  tooltip,
  maxWidth = '24rem',
  buttonStyle,
  testId = 'info-popover',
  popoverTestId = `${testId}-content`
}) => {
  const [show, setShow] = useState(false);
  const targetRef = useRef(null);
  const closeTimerRef = useRef(null);
  /** Whether the pointer is over the popover - see handleBlur. */
  const pointerInsideRef = useRef(false);

  const open = () => {
    clearTimeout(closeTimerRef.current);
    setShow(true);
  };
  const closeSoon = () => {
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setShow(false), CLOSE_DELAY_MS);
  };
  const close = () => {
    clearTimeout(closeTimerRef.current);
    pointerInsideRef.current = false;
    setShow(false);
  };
  useEffect(() => () => clearTimeout(closeTimerRef.current), []);

  const handleBlur = () => {
    if (!pointerInsideRef.current) closeSoon();
  };

  return (
    <>
      <button
        ref={targetRef}
        type="button"
        className="btn btn-link p-0 d-inline-flex align-items-center gap-1 text-decoration-none"
        style={buttonStyle}
        aria-label={label ? undefined : ariaLabel}
        aria-expanded={show}
        title={tooltip}
        onMouseEnter={open}
        onMouseLeave={closeSoon}
        onFocus={open}
        onBlur={handleBlur}
        onClick={open}
        data-testid={testId}>
        <MdInfoOutline size={22} color={`var(--${tone})`} aria-hidden="true" />
        {label && (
          <span className="fs-12" style={{ color: 'var(--text-main)' }}>
            {label}
          </span>
        )}
      </button>

      <Overlay
        show={show}
        target={targetRef.current}
        placement="bottom"
        flip
        rootClose
        onHide={(event) => {
          const isKey = event?.type?.startsWith('key');
          if (!isKey && targetRef.current?.contains(event?.target)) return;
          setShow(false);
        }}>
        <Popover
          style={{ maxWidth: `min(${maxWidth}, calc(100vw - 1rem))` }}
          onMouseEnter={() => {
            pointerInsideRef.current = true;
            open();
          }}
          onMouseLeave={() => {
            pointerInsideRef.current = false;
            closeSoon();
          }}
          data-testid={popoverTestId}>
          {title && (
            <Popover.Header as="div" className="fs-12 fw-bold">
              {title}
            </Popover.Header>
          )}
          <Popover.Body className="fs-12">
            {typeof children === 'function' ? children(close) : children}
          </Popover.Body>
        </Popover>
      </Overlay>
    </>
  );
};

export default InfoPopover;
