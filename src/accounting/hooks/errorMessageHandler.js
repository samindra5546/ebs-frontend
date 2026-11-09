// --- third-party packages ---
import Swal from 'sweetalert2';

// --- @accounting module ---
import { notifyError } from '@accounting/utils/customToast';

// const errorMessageHandler = (err) => {
//   let dataMsg = err?.response?.data?.message ?? '';
//   const dataMsgArr = err?.response?.data?.data ?? [];

//   if (dataMsg || dataMsgArr?.length > 0) {
//     dataMsg =
//       dataMsg + dataMsgArr?.reduce((acc, curr) => acc + curr + ' ', '');
//   } else if (err?.message) {
//     dataMsg = err?.message;
//   } else {
//     dataMsg = 'Something went wrong';
//   }
//   dataMsg.length < 200
//     ? Swal.fire({
//         icon: 'error',
//         text: dataMsg
//       })
//     : notifyError(dataMsg);
// };

/**
 * The text errorMessageHandler shows, for a caller that presents it in its own
 * dialog (e.g. requisition submit: "saved, but the attachments failed").
 */
export const getErrorMessage = (err) => {
  const message = err?.response?.data?.message ?? '';
  const details = err?.response?.data?.data ?? [];

  if (message || details?.length > 0) return message + details.join(' ');
  return err?.message || 'Something went wrong';
};

const errorMessageHandler = (err) => {
  const dataMsg = getErrorMessage(err);

  if (dataMsg.length < 200) {
    setTimeout(() => {
      Promise.resolve().then(() => {
        Swal.fire({
          icon: 'error',
          text: dataMsg
        });
      });
    }, 50);
  } else {
    notifyError(dataMsg);
  }
};
export default errorMessageHandler;

