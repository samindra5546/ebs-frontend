import { notifyError } from "../../flight/components/SharedLayouts/Toaster";

export default function axiosErrorHandler(error) {
  if (error?.response) {
    return notifyError(error?.response?.data);
  } else if (error?.request) {
    return notifyError(error?.request);
  } else {
    return notifyError(error?.message ?? "Something went wrong");
  }
}