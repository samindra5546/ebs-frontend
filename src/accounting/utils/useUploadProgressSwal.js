// --- third-party packages ---
import { useEffect, useRef } from 'react';
import Swal from 'sweetalert2';

// Exported so a hand-driven multi-step dialog (requisition submit) shows the
// same bar instead of a copy of it.
export const progressHtml = (percent) => `
    <div class="upload-progress-container">
        <div class="upload-progress-track">
            <div class="upload-progress-fill" style="width: ${percent}%"></div>
        </div>
        <div class="upload-progress-label">${percent}%</div>
    </div>

    <style>
      .upload-progress-container {
        padding: 0.5rem 0;
      }
      .upload-progress-track {
        width: 100%;
        height: 0.75rem;
        background: #ddd;
        border-radius: 0.5rem;
        overflow: hidden;
      }
      .upload-progress-fill {
        height: 100%;
        background: var(--primary);
        transition: width 0.2s ease;
      }
      .upload-progress-label {
        margin-top: 0.5rem;
        font-size: 0.9rem;
        font-weight: bold;
        color: var(--primary);
      }
    </style>
`;

// Same shape as useLoadingSwal, but shows a live percentage bar instead of an
// indeterminate spinner - meant for uploads that can genuinely take a while
// (e.g. a large batch-voucher multipart submission) where the user benefits
// from seeing it's actually progressing, not just "processing".
const useUploadProgressSwal = (
  isLoading = false,
  progress = 0,
  loadingText = 'Please wait...'
) => {
  const isOpenRef = useRef(false);

  useEffect(() => {
    if (isLoading && !isOpenRef.current) {
      isOpenRef.current = true;

      Swal.fire({
        title: loadingText,
        allowEscapeKey: false,
        allowOutsideClick: false,
        showCancelButton: false,
        showConfirmButton: false,
        html: progressHtml(progress)
      });
    } else if (isLoading && isOpenRef.current) {
      Swal.update({ html: progressHtml(progress) });
    }

    if (!isLoading && isOpenRef.current) {
      Swal.close();
      isOpenRef.current = false;
    }
  }, [isLoading, progress, loadingText]);
};

export default useUploadProgressSwal;
