// --- third-party packages ---
import { useMemo } from 'react';
import { useWatch } from 'react-hook-form';

// --- other modules ---
import { API as ReqAPI } from '@requisition/api/endpoints';
import RequisitionUseGet from '@requisition/hooks/useGet';

export default function useRequisitionLink({
  control,
  savedRequisitionNo = null,
  savedVoucherAttachments = []
}) {
  const selectedCode = useWatch({ control, name: 'requisitionId' });

  const savedRequisitionAttachments = useMemo(
    () =>
      (savedVoucherAttachments ?? []).filter((file) => !file?.transactionNo),
    [savedVoucherAttachments]
  );

  const canReuseSaved =
    !!savedRequisitionNo &&
    selectedCode === savedRequisitionNo &&
    Array.isArray(savedVoucherAttachments);

  const { data: requisitionList } = RequisitionUseGet({
    apiEndpoint: ReqAPI.GET_APPROVED_REQUISITION_DROPDOWN__URL
  });

  const requisitionOptions = useMemo(
    () =>
      (requisitionList?.data ?? [])
        .filter((item) => item?.code)
        .map((item) => ({
          id: item.code,
          name: item?.name ? `${item.code} (${item.name})` : item.code
        })),
    [requisitionList]
  );

  const selectedRequisitionId = useMemo(
    () =>
      selectedCode
        ? requisitionList?.data?.find((item) => item?.code === selectedCode)?.id
        : null,
    [requisitionList, selectedCode]
  );

  const { data: attachmentResponse, isFetching: attachmentsLoading } =
    RequisitionUseGet({
      apiEndpoint: `${ReqAPI.GET_ATTACHMENT_BY_ID}/${selectedRequisitionId}`,
      isEnable: Boolean(selectedRequisitionId) && !canReuseSaved
    });

  const requisitionAttachments = canReuseSaved
    ? savedRequisitionAttachments
    : selectedRequisitionId
      ? (attachmentResponse?.data ?? [])
      : [];

  return {
    requisitionOptions,
    // GUID of the picked requisition (the field stores its code); null until
    // one is picked or when it is not in the approved list.
    selectedRequisitionId: selectedRequisitionId ?? null,
    requisitionAttachments,
    attachmentsLoading
  };
}
