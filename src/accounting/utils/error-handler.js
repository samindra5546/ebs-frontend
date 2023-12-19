import { ERROR_RESPONSE_MSG_FALLBACK_TEXT } from "./other-text";

export function ErrorResponseHandler(error) {
  return (error?.response?.data?.message ?? ERROR_RESPONSE_MSG_FALLBACK_TEXT);
}