import { toast } from 'react-toastify';

const tourMutationToaster = (promise) =>
  toast.promise(promise, {
    pending: 'Submitting...',
    success: { render: renderSuccessMessage },
    error: { render: renderErrorMessage }
  });

const renderSuccessMessage = ({ data: { data = {} } = {} }) => {
  return data?.message ?? 'Completed successfully';
};

const renderErrorMessage = ({ data = {} }) => {
  const responseData = data?.response?.data?.message;

  return responseData ?? 'Something went wrong';
};

export default tourMutationToaster;
