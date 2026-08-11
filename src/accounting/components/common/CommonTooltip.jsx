// --- third-party packages ---
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// --- other modules ---
import '@/index.css';

const GAP = 8;
// Long labels wrap at this width instead of being squeezed into the anchor's
// column; short ones still size to their content.
const MAX_WIDTH = 150;

/**
 * Hover/focus tooltip.
 *
 * The bubble is PORTALLED to <body> and positioned `fixed`, rather than being an
 * absolutely-positioned child of the anchor. That matters for three reasons the
 * previous in-flow version got wrong:
 *
 *  1. An absolutely-positioned box shrink-to-fits against its CONTAINING BLOCK —
 *     here the tiny icon wrapper — so any text longer than an icon wrapped one
 *     or two characters per line. This is the "restricted to the column" symptom.
 *  2. It was clipped by any ancestor with `overflow` — notably `.table-responsive`
 *     on every list screen.
 *  3. It still contributed to that ancestor's scrollable area, which is where the
 *     phantom horizontal scrollbar on bordered tables came from.
 *
 * `position: fixed` escapes ancestor overflow clipping (no transformed ancestor
 * is involved here) and contributes to no scroll region at all.
 *
 * Props are unchanged — `text`, `placement`, `children`, `show` — and the
 * `.position-relative` wrapper is kept so no consumer's layout shifts.
 */
const CommonTooltip = ({ text, placement = 'top', children, show = true }) => {
  const anchorRef = useRef(null);
  const [rect, setRect] = useState(null);

  const measure = useCallback(() => {
    const node = anchorRef.current;
    if (!node) return;

    const { top, bottom, left, width } = node.getBoundingClientRect();
    setRect({ top, bottom, left, width });
  }, []);

  const hide = useCallback(() => setRect(null), []);

  // Anything that moves the anchor invalidates the measurement. `capture` is
  // required so scrolling of a nested container (a table body, the batch
  // voucher tray) is caught too, not just the window.
  useEffect(() => {
    if (!rect) return undefined;

    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);

    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [rect, hide]);

  const isVisible = show && rect && text;

  // Flip below when there isn't room above, so the bubble never leaves the
  // viewport for rows near the top of the screen.
  const openBelow = placement === 'bottom' || (rect ? rect.top < 44 : false);

  // Anchored to the anchor's horizontal centre; the -50% X shift does the
  // centring, and the -100% Y shift lifts the box fully above it.
  const bubbleStyle = rect
    ? {
        left: rect.left + rect.width / 2,
        top: openBelow ? rect.bottom + GAP : rect.top - GAP,
        transform: openBelow ? 'translateX(-50%)' : 'translate(-50%, -100%)',
        maxWidth: MAX_WIDTH
      }
    : undefined;

  return (
    <div
      className="position-relative"
      ref={anchorRef}
      onMouseEnter={measure}
      onMouseLeave={hide}
      onFocus={measure}
      onBlur={hide}>
      {children}

      {isVisible &&
        createPortal(
          // The modifier picks which edge the caret sits on, so it always
          // points back at the anchor whichever way the bubble flipped.
          <div
            className={`common-tooltip-floating common-tooltip-floating--${
              openBelow ? 'below' : 'above'
            }`}
            style={bubbleStyle}>
            {text}
          </div>,
          document.body
        )}
    </div>
  );
};

export default CommonTooltip;
