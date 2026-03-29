import Swal from 'sweetalert2';
import { notifyError } from '../utils/customToast';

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

const errorMessageHandler = (err) => {
  let dataMsg = err?.response?.data?.message ?? '';
  const dataMsgArr = err?.response?.data?.data ?? [];

  if (dataMsg || dataMsgArr?.length > 0) {
    dataMsg = dataMsg + dataMsgArr.join(' ');
  } else if (err?.message) {
    dataMsg = err.message;
  } else {
    dataMsg = 'Something went wrong';
  }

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

