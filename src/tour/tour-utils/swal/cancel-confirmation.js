import Swal from "sweetalert2"

const cancelConfirmation = () => {
    return Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, cancel it!',
      input: 'text',
      inputPlaceholder: 'Please enter remarks',
      inputValidator(value) {
        if (!value || value === '') {
          return 'Please enter some remarks.'
        }
      }
    })
  }


  export default cancelConfirmation