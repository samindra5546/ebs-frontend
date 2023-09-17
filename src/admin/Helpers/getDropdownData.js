import { useQuery } from "@tanstack/react-query";

const API = "api";
const COMMON = "CommonDropdown";

const TRIPTYPES = "DropdownForTripTypes";
const AIRPORTS = "DropdownForAirports";

export const getTripTypeDropdownData = () => {
  const { data: { data = [] } = {} } = useQuery([
    `/${API}/${COMMON}/${TRIPTYPES}`,
  ]);
  return data;
};

export const getAirportDropdownData = () => {
  const { data: { data = [] } = {} } = useQuery([
    `/${API}/${COMMON}/${AIRPORTS}`,
  ]);
  return data;
};
