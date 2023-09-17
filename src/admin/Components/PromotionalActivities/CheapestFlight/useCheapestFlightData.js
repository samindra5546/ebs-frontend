import { useMutation, useQuery } from "@tanstack/react-query";
import flightAPI from "../../../Helpers/flightAPI";
import mutationToaster from "../../../Helpers/mutationToaster";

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
    mutationToaster(flightAPI.post("/api/CheapestFlight/Add", payload)),
  );
};

export const useDeleteCheapestFlightData = () => {
  return useMutation((id) =>
    mutationToaster(flightAPI.delete(`/api/CheapestFlight/Delete/${id}`)),
  );
};

export const useUpdateCheapestFlightData = () => {
  return useMutation((payload) =>
    mutationToaster(flightAPI.put(`/api/CheapestFlight/Update`, payload)),
  );
};
