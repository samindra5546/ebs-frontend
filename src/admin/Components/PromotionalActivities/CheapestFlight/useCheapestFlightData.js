import { useQuery, useMutation } from "@tanstack/react-query";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";

export const useGetAllCheapestFlightsData = (pageNumber = 1, pageSize = 10) => {
  return useQuery([
    `/api/CheapestFlight/GetAll?PageNumber=${pageNumber}&PageSize=${pageSize}`,
  ]);
};

export const useSingleCheapestFlightData = (id = 1) => {
  return useQuery([`/api/CheapestFlight/Get/${id}`]);
};

export const useAddCheapestFlightData = () => {
  return useMutation(
    (payload) => globalAxiosInstance.post("/api/CheapestFlight/Add", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
      },
      onError: handleOnErrorValidationMessage,
    },
  );
};

export const useDeleteCheapestFlightData = () => {
  return useMutation(
    (id) => globalAxiosInstance.delete(`/api/CheapestFlight/Delete/${id}`),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
      },
      onError: handleOnErrorValidationMessage,
    },
  );
};

export const useUpdateCheapestFlightData = () => {
  return useMutation(
    (payload) => globalAxiosInstance.put(`/api/CheapestFlight/Update`, payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
      },
      onError: handleOnErrorValidationMessage,
    },
  );
};
