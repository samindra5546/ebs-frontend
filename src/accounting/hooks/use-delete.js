// hook/usePut.js
import React,{useState} from 'react';
import { useMutation } from "@tanstack/react-query";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifyError } from "../../admin/Components/SharedLayouts/Toaster";


const useDelete = (apiEndpoint, onSuccessCallback, onErrorCallback) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { mutate, isLoading } = useMutation(
    (id) => globalAxiosInstance.delete(`${apiEndpoint}/${id}`),
    
    {
      onSuccess: (response) => {
        onSuccessCallback(response.data.message);
      },
      onError: (errors) => {
        console.log("errors",errors);
        notifyError(errors.response?.data?.message)
        onErrorCallback(errors.response.data.message);
      },
    }
  );
  return {
    mutate,
    isLoading,
  };
};

export default useDelete;