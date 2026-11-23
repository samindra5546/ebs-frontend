// --- third-party packages ---
import { useMutation } from '@tanstack/react-query';

// --- @purchaseInventory module ---
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

/**
 * The workflow transition each purchase/inventory document has once it has been
 * saved as a draft — Stock Requisition "Submit", GRN "Post", Stock Issue
 * "Issue", Purchase Order "Confirm Order". All are `POST <endpoint>/{id}`.
 *
 * `usePost` can't serve these: it binds its URL when the hook is created, and
 * the id is only known per row. So this mirrors the `useMutation` +
 * `purchaseInventoryAxiosInstance` shape already used for PURCHASE_ORDER_CHANGE_STATUS.
 *
 * `body` is optional — the three inventory documents send none, while
 * ChangeStatus needs `{ status }`.
 */
const useDocumentWorkflowAction = ({
  endpoint,
  // Imperative verb — used in the confirm prompt and the failure message.
  actionLabel,
  // Past participle for the success message. Passed explicitly because naive
  // suffixing is wrong for most of these verbs ("submited", "issueed").
  pastTenseLabel,
  documentLabel,
  body,
  onSuccess
}) => {
  const { mutate, isLoading } = useMutation(
    (id) => purchaseInventoryAxiosInstance.post(`${endpoint}/${id}`, body),
    {
      onSuccess: (response) => {
        notifySuccess(
          response?.data?.message ||
            `${documentLabel} ${pastTenseLabel} successfully`
        );
        onSuccess?.();
      },
      onError: (error) =>
        notifyError(
          error?.response?.data?.message ||
            `Failed to ${actionLabel.toLowerCase()} ${documentLabel}`
        )
    }
  );

  /** Confirms first — the transition is not reversible from the UI. */
  const run = async (row) => {
    if (!row?.id) return;

    const confirmed = await checkForConfirmation({
      msg: row?.documentNo
        ? `Are you sure you want to ${actionLabel.toLowerCase()} "${row.documentNo}"?`
        : `Are you sure you want to ${actionLabel.toLowerCase()} this ${documentLabel}?`
    });

    if (confirmed) mutate(row.id);
  };

  return { run, isLoading };
};

/**
 * Draft is the only state these actions are valid from. Missing/unknown status
 * deliberately reads as actionable so a response that doesn't carry `statusName`
 * can't lock the button out — the backend stays the real gate.
 */
export const isDraftDocument = (statusName) =>
  !statusName || String(statusName).trim().toLowerCase() === 'draft';

export default useDocumentWorkflowAction;
