import { useQuery, useMutation } from "@tanstack/react-query"
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler"; 

export const useAllCheapestFlightsData = (pageNumber = 1, pageSize = 10)=> {
    return useQuery([`/api/CheapestFlight/GetAll?PageNumber=${pageNumber}&PageSize=${pageSize}`,]);
}

export const useSingleCheapestFlightData = (id = 1) => {
    return useQuery([`/api/CheapestFlight/Get/${id}`,]);
}

export const useAddCheapestFlightData = (url) => {
    return useMutation(
        (payload) => globalAxiosInstance.post(url, payload),
        {
          onSuccess: (response) => {
            notifySuccess(response.data.message);
          },
          onError: handleOnErrorValidationMessage,
        }
      );
}

export const useDeleteCheapestFlightData = (id) => {
  return useMutation(
      () => globalAxiosInstance.delete(`/api/CheapestFlight/Delete/${id}`),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
        },
        onError: handleOnErrorValidationMessage,
      }
    );
}