// --- third-party packages ---
import { useEffect, useRef } from 'react';
import Swal from 'sweetalert2';

// Exported so a hand-driven multi-step dialog (requisition submit) shows the
// same spinner instead of a copy of it.
export const alertContainer = `
    <div class="my-container">
        <div class="my-spinner"></div>
    </div>

    <style>
      .my-container{
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center; 
      }
      .my-spinner {
        width: 45px;
        height: 45px;
        border: 4px solid #ddd;
        border-top-color: var(--primary);
        border-radius: 50%;
        animation: spin 0.9s linear infinite;
        margin: 10px auto 0;
      }
      @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    </style>
`;

const useLoadingSwal = (isLoading = false, loadingText = 'Processing...') => {
  const isOpenRef = useRef(false);
  // The title the open dialog was fired with - how unmount knows it is ours.
  const openTitleRef = useRef(null);

  useEffect(() => {
    if (isLoading && !isOpenRef.current) {
      isOpenRef.current = true;
      openTitleRef.current = loadingText;

      Swal.fire({
        title: loadingText,
        allowEscapeKey: false,
        allowOutsideClick: false,
        showCancelButton: false,
        showConfirmButton: false,
        html: alertContainer
        // didOpen: () => {
        //   Swal.showLoading();
        // }
      });
    }

    if (!isLoading && isOpenRef.current) {
      Swal.close();
      isOpenRef.current = false;
    }
  }, [isLoading, loadingText]);

  // Unmounted while still loading - e.g. a success handler navigated away
  // before isLoading turned false (bank Re-Run, 2026-10-15): nothing else
  // would ever close the dialog, and it spun forever over the next page.
  // Closes only while the dialog on screen is still THIS loader, so another
  // dialog opened meanwhile is left alone.
  useEffect(
    () => () => {
      if (!isOpenRef.current) return;
      isOpenRef.current = false;
      if (
        Swal.isVisible() &&
        Swal.getTitle()?.textContent === openTitleRef.current
      ) {
        Swal.close();
      }
    },
    []
  );
};

export default useLoadingSwal;

