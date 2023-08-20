import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

function getCheapestFlightsFormSchema() {
    return yup.object({
        // TODO - add appropriate validations
        tripType: yup
          .number()
          .notOneOf([0], "Trip type is required")
          .required("Trip type is required"),
        originAirport: yup
          .number()
          .notOneOf([0], "Origin airport is required")
          .required("Origin airport is required"),
        destinationAirport: yup
          .number()
          .notOneOf([0], "Destination airport is required")
          .required("Destination airport is required"),
        startFareAmount: yup.number().required("Start fare amount is required"),
        status: yup.boolean().required("Status is required"),
      });
}

export function getCheapestFlightsForm() {
    return useForm({
        mode: "all",
        resolver: yupResolver(getCheapestFlightsFormSchema()),
        defaultValues: {
          tripType: 0,
          originAirport: 0,
          destinationAirport: 0,
          startFareAmount: null,
          status: true,
        },
      });
}