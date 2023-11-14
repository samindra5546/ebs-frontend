import * as yup from "yup";

//organization create schema
export const organizationSchema = yup
  .object({
    name: yup
      .string()
      .trim()
      .required("Organization name required")
      .max(200, "Organization name should be less than 200 characters"),
  })
  .required();
