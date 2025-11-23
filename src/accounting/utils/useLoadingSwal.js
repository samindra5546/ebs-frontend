import { useEffect, useRef } from 'react';
import Swal from 'sweetalert2';

const alertContainer = ` 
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

  useEffect(() => {
    if (isLoading && !isOpenRef.current) {
      isOpenRef.current = true;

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
};

export default useLoadingSwal;

