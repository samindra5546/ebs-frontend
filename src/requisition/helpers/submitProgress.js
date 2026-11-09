// --- third-party packages ---
import Swal from 'sweetalert2';

// --- other modules ---
import { alertContainer as spinnerHtml } from '@accounting/utils/useLoadingSwal';
import { progressHtml } from '@accounting/utils/useUploadProgressSwal';

/**
 * One blocking "in progress" dialog for a multi-step save (2026-11-09):
 * requisition create / update / send-for-approval, then its attachments. It
 * stays open across the steps - only the title and body change - so the user
 * sees one process instead of a toast per request.
 *
 * Imperative rather than useLoadingSwal / useUploadProgressSwal: those follow a
 * single isLoading flag with a fixed title; this needs a title per step and a
 * spinner that turns into a percentage bar mid-flight.
 *
 * The popup carries POPUP_CLASS so close / update only ever touch THIS dialog,
 * never another one (e.g. an error Swal) that took its place.
 */
const POPUP_CLASS = 'requisition-submit-progress';

export const isSubmitProgressOpen = () =>
  Swal.isVisible() && !!Swal.getPopup()?.classList?.contains(POPUP_CLASS);

/** Opens the dialog with a spinner. Not awaited - it closes programmatically. */
export const showSubmitProgress = (title) => {
  Swal.fire({
    title,
    html: spinnerHtml,
    allowEscapeKey: false,
    allowOutsideClick: false,
    showCancelButton: false,
    showConfirmButton: false,
    customClass: { popup: POPUP_CLASS }
  });
};

/** Next step: new title; a 0-100 `percent` swaps the spinner for the bar. */
export const updateSubmitProgress = (title, percent = null) => {
  if (!isSubmitProgressOpen()) return;
  Swal.update({
    title,
    html: percent === null ? spinnerHtml : progressHtml(percent)
  });
};

export const closeSubmitProgress = () => {
  if (isSubmitProgressOpen()) Swal.close();
};

/** axios `onUploadProgress` event -> whole percent, or null when unknown. */
export const uploadPercent = (event) =>
  event?.total ? Math.round((event.loaded / event.total) * 100) : null;
