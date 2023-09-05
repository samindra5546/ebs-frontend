import { useMutation, useQuery } from "@tanstack/react-query";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import mutationToaster from "../../../../utils/mutationToaster";

export const useGetAllCheapestFlightsData = (pageNumber = 1, pageSize = 10) => {
  return useQuery([
    `/api/CheapestFlight/GetAll?PageNumber=${pageNumber}&PageSize=${pageSize}`,
  ]);
};

export const useSingleCheapestFlightData = (id = 1) => {
  return useQuery([`/api/CheapestFlight/Get/${id}`]);
};

export const useAddCheapestFlightData = () => {
  return useMutation((payload) =>
    mutationToaster(
      globalAxiosInstance.post("/api/CheapestFlight/Add", payload),
    ),
  );
};

export const useDeleteCheapestFlightData = () => {
  return useMutation((id) =>
    mutationToaster(
      globalAxiosInstance.delete(`/api/CheapestFlight/Delete/${id}`),
    ),
  );
};

export const useUpdateCheapestFlightData = () => {
  return useMutation((payload) =>
    mutationToaster(
      globalAxiosInstance.put(`/api/CheapestFlight/Update`, payload),
    ),
  );
};
