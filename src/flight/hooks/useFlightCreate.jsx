import { useMutation } from "@tanstack/react-query";
import flightAPI from "../helpers/flightAPI";
import mutationToaster from "../helpers/mutationToaster";

const useFlightCreate = ({
  endpoint = "",
  isMultiPart = false,
  onSuccess = () => {},
  onError = () => {},
  onSettled = () => {},
}) => {
  const mutation = useMutation(
    (data) =>
      mutationToaster(
        flightAPI.post(endpoint, data, {
          headers: {
            "Content-Type": isMultiPart
              ? "multipart/form-data"
              : "application/json",
          },
        }),
      ),
    {
      onSuccess,
      onError,
      onSettled,
    },
  );

  return mutation;
};

export default useFlightCreate;
