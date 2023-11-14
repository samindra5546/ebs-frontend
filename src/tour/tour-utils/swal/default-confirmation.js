import Swal from "sweetalert2";

const defaultConfirmation = () => {
    return Swal.fire({
      title: "Are you sure?",
      text: "This card will be default",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#9568FF",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, default it!",
    });
  };

  export default defaultConfirmation