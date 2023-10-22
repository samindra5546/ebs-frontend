import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";

const useValidatedForm = (validationSchema) => {
  return useForm({
    mode: "all",
    resolver: yupResolver(validationSchema),
  });
};

export default useValidatedForm;
