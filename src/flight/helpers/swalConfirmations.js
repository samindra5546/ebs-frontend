import Swal from 'sweetalert2';

export const defaultConfirmation = (
  text = "You won't be able to revert this!",
  confirmButtonText = 'Yes, default it!',
  cancelButtonText = 'No, cancel!'
) => {
  return Swal.fire({
    title: 'Are you sure?',
    text: text,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: confirmButtonText,
    cancelButtonText: cancelButtonText
  });
};

export const deleteConfirmation = ({
  text = "You won't be able to revert this!"
} = {}) => {
  return Swal.fire({
    title: 'Are you sure?',
    text,
    icon: 'warning',
    iconColor: '#d33',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it!'
  });
};

export const saveConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure ?',
    text: 'Do you really want to save the data ?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes!'
  });
};

export const tansactionConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure ?',
    text: 'Do you want to retry this transaction?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes'
  });
};

export const emailConfirmation = () => {
  return Swal.fire({
    title: 'Are you sure ?',
    text: 'Do you want send to the customer',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, send it!'
  });
};
