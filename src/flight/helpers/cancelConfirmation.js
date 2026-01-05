import Swal from 'sweetalert2';

export const cancelConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    text: "You won't be able to revert this!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, cancel it!',
    input: 'text',
    inputPlaceholder: 'Please enter remarks',
    inputValidator(value) {
      if (!value || value === '') {
        return 'Please enter some remarks.';
      }
    }
  });
};
