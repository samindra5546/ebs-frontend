// --- third-party packages ---
import { useLayoutEffect, useState } from 'react';

/** Room left above and below, so the box never sits flush with an edge. */
const EDGE_GAP = 16;

/**
 * The tallest a scroll box can be while it - and whatever sits under it (e.g.
 * a pager) - still fits in the window below the app's fixed header. A long
 * table then shows as many rows as the screen allows (user, 2026-10-25):
 * scroll the page until the table reaches the header, and the rest is read by
 * scrolling inside it.
 *
 * Returns `[height, belowRef]`. `belowRef` is a CALLBACK ref for the element
 * under the box, so an element that mounts late - DataTable's pager appears
 * only once there are records - is still measured when it arrives. Without
 * one the box gets the whole height.
 *
 * The header's height is read off `.content-body`'s top padding - the
 * clearance both shells (Odoo navbar, classic header) reserve for it - so
 * neither shell's figure is hardcoded here. Recomputed when the window or the
 * element below changes size (a pager that wraps on a phone grows taller).
 * Never less than `min`, so a short window still gets a usable table.
 */
const useViewportFitHeight = ({ min = 320 } = {}) => {
  const [height, setHeight] = useState(min);
  const [below, setBelow] = useState(null);

  useLayoutEffect(() => {
    const measure = () => {
      const contentBody = document.querySelector('.content-body');
      const headerClearance = contentBody
        ? parseFloat(getComputedStyle(contentBody).paddingTop) || 0
        : 0;
      const belowHeight = below?.offsetHeight ?? 0;

      setHeight(
        Math.max(
          min,
          Math.floor(
            window.innerHeight - headerClearance - belowHeight - EDGE_GAP * 2
          )
        )
      );
    };

    measure();
    window.addEventListener('resize', measure);
    const observer =
      below && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measure)
        : null;
    observer?.observe(below);

    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [below, min]);

  return [height, setBelow];
};

export default useViewportFitHeight;
