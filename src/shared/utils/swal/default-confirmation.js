import Swal from 'sweetalert2';

const defaultConfirmation = ({ text }) => {
  return Swal.fire({
    title: 'Are you sure?',
    text: text || 'This will change the value',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, change it!'
  });
};

export default defaultConfirmation;
