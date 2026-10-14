// --- @accounting module ---
import { escapeHtml } from '@accounting/utils/other-text';

/**
 * Prints one DOM node on its own, from a throwaway iframe.
 *
 * Why not react-to-print: its v2 line resolves the node through
 * ReactDOM.findDOMNode, which React 19 removed, so it throws before anything is
 * printed. It was removed from the project on 2026-10-13 together with its only
 * callers (two unused admin-panel pages); this helper needs no dependency.
 *
 * Only the node's own markup is copied - none of the app's stylesheets - so the
 * node must be styled inline (or by `pageStyle`), which the cheque sheets and
 * the asset barcode labels are by design.
 */

let activeFrame = null;

const removeFrame = (frame) => {
  frame?.remove();
  if (activeFrame === frame) activeFrame = null;
};

export const printNode = (node, { pageStyle = '', title = '' } = {}) => {
  if (!node) return;

  // A previous print that never reported `afterprint` is cleared here.
  removeFrame(activeFrame);

  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.setAttribute('tabindex', '-1');
  // Off-screen rather than display:none / visibility:hidden, which some
  // browsers carry over into the printed frame.
  frame.style.cssText =
    'position:fixed;left:-10000px;top:0;width:0;height:0;border:0;';

  frame.onload = () => {
    const printWindow = frame.contentWindow;
    if (!printWindow) return;
    printWindow.addEventListener('afterprint', () => removeFrame(frame));
    printWindow.focus();
    printWindow.print();
  };

  frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(
    title
  )}</title><style>${pageStyle}</style></head><body>${node.outerHTML}</body></html>`;

  activeFrame = frame;
  document.body.appendChild(frame);
};
