import Swal from 'sweetalert2';

export const declineConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    text: "You won't be able to revert this!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, decline this tour inquiry!'
  });
};
