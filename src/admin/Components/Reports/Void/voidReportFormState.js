import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

function getVoidReportFormSchema() {
  return yup.object().shape(
    {
      fromDate: yup
        .date()
        .when("toDate", {
          is: (val) => val,
          then: (schema) =>
            schema
              .max(
                yup.ref("toDate"),
                "From date must not be greater than the to date"
              )
              .required("From date is a required field"),
          otherwise: (schema) => schema.notRequired(),
        })
        .typeError(""),
      toDate: yup
        .date()
        .when("fromDate", {
          is: (val) => val,
          then: (schema) =>
            schema
              .min(
                yup.ref("fromDate"),
                "To date must not be less than the from date"
              )
              .required("To date is a required field"),
          otherwise: (schema) => schema.notRequired(),
        })
        .typeError(""),

      bookingId: yup.string().notRequired(),
    },
    ["fromDate", "toDate"]
  );
}

export function getVoidReportForm() {
  return useForm({
    mode: "all",
    resolver: yupResolver(getVoidReportFormSchema()),
    defaultValues: {
      fromDate: null,
      toDate: null,
      bookingId: null,
    },
  });
}

export function setVoidReportForm(data, setValue) {
  setValue("fromDate", data?.fromDate);
  setValue("toDate", data?.toDate);
  setValue("bookingId", data?.bookingId);
}
