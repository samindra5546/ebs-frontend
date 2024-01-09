import Swal from 'sweetalert2';

export const archiveConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    input: 'text',
    inputValidator: (result) => !result && 'You need to write something!',
    inputPlaceholder: 'Type your remarks here',
    inputAttributes: {
      autocapitalize: 'off'
    },
    text: 'This request will be marked as “Archived”.',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Archived it!'
  });
};
export const unarchiveConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    input: 'text',
    inputValidator: (result) => !result && 'You need to write something!',
    inputPlaceholder: 'Type your remarks here',
    inputAttributes: {
      autocapitalize: 'off'
    },
    text: 'This request will be marked as “Un-Archived”.',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Un-Archived it!'
  });
};

export const assignToMeConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    text: 'This request will be marked as “Assigned”.',
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: '#9568ff',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Assign it!'
  });
};

export const resolveConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    text: 'This request will be marked as “Resolved”.',
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: '#9568ff',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Resolved it!'
  });
};

export const onHoldConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    text: 'This request will be marked as “on-hold”.',
    icon: 'info',
    showCancelButton: true,
    confirmButtonColor: '#9568ff',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Hold it!'
  });
};
export const handOverConfirmation = async (inputOptions) => {
  const { value, isConfirmed } = await Swal.fire({
    title: 'Are you sure?',
    text: 'This request will be assign seleted person.',
    input: 'select',
    inputOptions: inputOptions,
    inputPlaceholder: 'Select a user',
    showCancelButton: true,
    confirmButtonColor: '#9568ff',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, Hand-Over it!',
    inputValidator: (value) => {
      if (!value) {
        return 'You need to choose one!';
      }
    }
  });
  return { value, isConfirmed };
};
