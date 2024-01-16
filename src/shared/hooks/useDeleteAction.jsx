import Swal from 'sweetalert2';
import deleteConfirmation from '../utils/swal/delete-confirmation';

const useDeleteAction = ({ deleteFn, apiEndpoint, title, refetch }) => {
  const { mutate: deleteMutate, isLoading: deleteLoading } = deleteFn(
    apiEndpoint,
    {
      onSuccess: () => {
        Swal.fire('Deleted!', `${title} Deleted Successfully`, 'success');
        !!refetch && refetch();
      },
      onError: (response) => {
        Swal.fire('Error', response.response.data.message, 'error');
      }
    }
  );

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
        }
      });
    }
  };

  return {
    deleteHandler,
    deleteMutate,
    deleteLoading
  };
};

export default useDeleteAction;
