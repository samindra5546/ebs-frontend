import Swal from 'sweetalert2';

export const archiveConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    text: "You won't be able to revert this!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#9568ff',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Archive it!'
  });
};
export const assignToMeConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: '#9568ff',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Assign it!'
  });
};
