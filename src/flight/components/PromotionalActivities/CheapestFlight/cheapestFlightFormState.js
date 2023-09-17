import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";

function getCheapestFlightsFormSchema() {
  return yup.object({
    tripTypeId: yup
      .number()
      .typeError("Trip type is required")
      .notOneOf([0], "Trip type is required")
      .required("Trip type is required"),
    originAirportId: yup
      .number()
      .typeError("Origin airport is required")
      .notOneOf([0], "Origin airport is required")
      .required("Origin airport is required"),
    destinationAirportId: yup
      .number()
      .typeError("Start fare amount is required")
      .notOneOf([0], "Destination airport is required")
      .required("Destination airport is required"),
    startFromAmount: yup
      .number()
      .typeError("Start fare amount is required")
      .required("Start fare amount is required"),
    isActive: yup.boolean().required("Status is required"),
  });
}

export function getCheapestFlightsForm() {
  return useForm({
    mode: "all",
    resolver: yupResolver(getCheapestFlightsFormSchema()),
    defaultValues: {
      tripTypeId: 0,
      originAirportId: 0,
      destinationAirportId: 0,
      startFromAmount: null,
      isActive: true,
    },
  });
}

export function setCheapestFlightsForm(data, setValue, setFocus) {
  setValue("tripTypeId", data.tripTypeId);
  setValue("originAirportId", data.originAirportId);
  setValue("destinationAirportId", data.destinationAirportId);
  setValue("startFromAmount", data.startFromAmount);
  setValue("isActive", data.isActive);
  setFocus("tripTypeId");
}
