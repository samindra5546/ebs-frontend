// --- third-party packages ---
import { useMemo } from 'react';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import useGET from '@requisition/hooks/useGet';
import {
  pickRequisitionApprovers,
  pickRequisitionNotifiers
} from '@requisition/utils/requisitionPeople';

/**
 * One saved requisition plus the lists its read-only screens (View, Approval)
 * need to show it: type / priority names, and the approver / notify-to users
 * picked on it, as `{ ...user, label, value }` options.
 *
 * The two pages used to fetch all of this separately and identically. Both also
 * fetched `GET_REQUISITION_DROPDOWN__URL`, which no child ever read - dropped.
 */
export default function useRequisitionRecord(requisitionId) {
  const { data: requisitionRes, isLoading } = useGET({
    apiEndpoint: `${API.GET_REQUISITION__URL}/${requisitionId}`,
    isEnable: Boolean(requisitionId)
  });

  const { data: typeRes } = useGET({
    apiEndpoint: API.GET_REQUISITION_TYPE_DROPDOWN__URL
  });
  const { data: priorityRes } = useGET({
    apiEndpoint: API.GET_REQUISITION_PRIORITY_DROPDOWN__URL
  });
  const { data: approverRes } = useGET({
    apiEndpoint: API.GET_APPROVER_USERS
  });
  const { data: notifyToRes } = useGET({
    apiEndpoint: API.GET_NOTIFY_TO_USERS
  });

  const requisition = requisitionRes?.data;

  // Picked users, read from the record; the dropdowns only fill in a missing
  // name or email (see requisitionPeople.js for why).
  const approvers = useMemo(
    () => pickRequisitionApprovers(requisition, approverRes?.data),
    [approverRes, requisition]
  );

  const notifyTo = useMemo(
    () => pickRequisitionNotifiers(requisition, notifyToRes?.data),
    [notifyToRes, requisition]
  );

  return {
    requisition,
    // A disabled query (no id) reports isLoading forever in React Query v4.
    isLoading: Boolean(requisitionId) && isLoading,
    requisitionTypes: typeRes?.data,
    priorities: priorityRes?.data,
    approvers,
    notifyTo
  };
}
