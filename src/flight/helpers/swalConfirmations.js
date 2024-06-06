import Swal from 'sweetalert2';

export const defaultConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure?',
    text: 'This card will be default',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, default it!'
  });
};

export const deleteConfirmation = ({
  text = "You won't be able to revert this!"
} = {}) => {
  return Swal.fire({
    title: 'Are you sure?',
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, delete it!'
  });
};

export const saveConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure ?',
    text: 'Do you really want to save the data ?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes!'
  });
};

export const tansactionConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure ?',
    text: 'Do you want to retry this transaction?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes'
  });
};

export const emailConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure ?',
    text: 'Do you want send to the customer',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#9568FF',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, send it!'
  });
};
