import { toast } from 'react-toastify';

const mutationToaster = (promise) =>
  toast.promise(promise, {
    pending: 'Submitting...',
    success: { render: renderSuccessMessage },
    error: { render: renderErrorMessage }
  });

const renderSuccessMessage = ({ data: { data = {} } = {} }) => {
  return data?.message ?? 'Completed successfully';
};

const renderErrorMessage = ({ data = {} }) => {
  const responseMessage = data?.response?.data?.message;
  console.log(
    '🚀 ~ file: mutationToaster.js:16 ~ renderErrorMessage ~ responseMessage:',
    responseMessage
  );
  const responseData = data?.response?.data?.data;
  console.log(
    '🚀 ~ file: mutationToaster.js:18 ~ renderErrorMessage ~ responseData:',
    responseData
  );

  if (responseData && responseData.length > 0) {
    return responseData.join('\n');
  }

  return (
    responseMessage ?? 'Server connection unavailable. Please check back later.'
  );
};

export default mutationToaster;
