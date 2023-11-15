import { confirmAlert } from "react-confirm-alert"; // Import
import "react-confirm-alert/src/react-confirm-alert.css"; // Import css

const ConfirmModal = ({ msg, setOpen, mutate }) => {
  const options = {
    // title: "Are you sure to delete this",
    message: msg,
    buttons: [
      {
        label: "Yes",
        onClick: () => {
          mutate();
          setOpen(false);
        },
      },
      {
        label: "No",
        onClick: () => {
          setOpen(false);
        },
      },
    ],
  };
  return confirmAlert(options);
};

export default ConfirmModal;
