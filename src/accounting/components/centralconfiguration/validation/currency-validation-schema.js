import * as yup from "yup";
const CurrencyValidationSchema = yup
  .object({
    currencyName: yup.string().trim().required("Name of  Currency is required"),
    currencyCode: yup
      .string()
      .max(3, "Currency Code cannot be more than 3 characters")
      .required("Currency Code is required")
      .matches(/^[A-Z]*$/, "currency Code must contain only capital letters"),

    currencySymbol: yup
      .string()
      .required("Symbol is required")
      .max(200, "Symbol can not be more than 200 characters"),
    // currencyUnitName: yup.string(),
    currencyUnitName: yup
      .string()
      .trim()
      .matches(/^[A-Za-z]+$/, "CurrencyUnite Name can only contain letters")
      .max(200, "Subunit can not be more than 200 characters"),
    currencySubUnitName: yup
      .string()
      .trim()
      .required("Subunit is required")
      .matches(/^[A-Za-z]+$/, "Subunit can only contain letters")
      .max(200, "Subunit can not be more than 200 characters"),
    isActive: yup.boolean(),
    baseCurrYn: yup.boolean(),
  })
  .required();

export default CurrencyValidationSchema;
