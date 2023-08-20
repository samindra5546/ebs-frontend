import { notifyError } from "../admin/Components/SharedLayouts/Toaster";

export const handleOnErrorValidationMessage = ({
  response: { data: { data, message = "" } = {} } = {},
}) => {
  console.log(response);
  if (!!data?.length) {
    data?.forEach(notifyError);
  } else {
    notifyError(message);
  }
};
