import Swal from 'sweetalert2';

const customCheckConfirmation = ({ fieldName, status }) => {
  return Swal.fire({
    title: 'Are you sure?',
    text: `This will mark this ${fieldName} as ${status ? 'inactive' : 'active'}`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, change it!'
  });
};

export default customCheckConfirmation;
