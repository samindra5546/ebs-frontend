// --- third-party packages ---
import { Button } from 'react-bootstrap';
import { BsBan, BsCheckAll } from 'react-icons/bs';
import { MdDelete, MdLocalPostOffice } from 'react-icons/md';

// --- @accounting module ---
import { ActionTypeNames } from '@accounting/utils/constants';

const { Pending, Approved } = ActionTypeNames;

export default function BulkActionBar({
  isChecker,
  status,
  isPosted,
  postData,
  isUserAllowedToDelete,
  hasBulkDeletePermission,
  hasBulkPostingPermission,
  hasApproveRejectPermission,
  invoicePostLoading,
  onDelete,
  onPost,
  onApprove,
  onReject
}) {
  if (isPosted) return null;

  const noneSelected = !postData?.length;

  if (isChecker) {
    // Checker Mode without approve/reject (another user's batch opened from
    // the batch list) is view-only.
    if (!hasApproveRejectPermission) return null;

    return (
      <>
        {status === Pending && (
          <Button
            disabled={noneSelected}
            size="lg"
            variant="success"
            className="d-flex align-items-center justify-content-center gap-1"
            onClick={onApprove}>
            <strong>Approve</strong>
            <BsCheckAll color="white" />
            {!noneSelected && (
              <strong style={{ fontSize: '0.825rem' }}>
                [{postData.length}]
              </strong>
            )}
          </Button>
        )}
        {(status === Pending || status === Approved) && (
          <Button
            disabled={noneSelected}
            size="lg"
            variant="danger"
            className="d-flex align-items-center justify-content-center gap-1"
            onClick={onReject}>
            <strong>Reject</strong>
            <BsBan color="white" />
            {!noneSelected && (
              <strong style={{ fontSize: '0.825rem' }}>
                [{postData.length}]
              </strong>
            )}
          </Button>
        )}
      </>
    );
  }

  return (
    <>
      {status === Pending && hasBulkDeletePermission && (
        <Button
          disabled={noneSelected}
          // disabled={noneSelected || !isUserAllowedToDelete}
          size="lg"
          variant="danger"
          className="d-flex align-items-center justify-content-center gap-1"
          onClick={onDelete}>
          <strong>Delete</strong>
          <MdDelete color="white" />
          {!noneSelected && (
            <strong style={{ fontSize: '0.825rem' }}>
              [{postData.length}]
            </strong>
          )}
        </Button>
      )}
      {status === Approved && hasBulkPostingPermission && (
        <Button
          disabled={noneSelected || invoicePostLoading}
          size="lg"
          variant="primary"
          className="d-flex align-items-center justify-content-center gap-1"
          onClick={onPost}>
          <strong>Post</strong>
          <MdLocalPostOffice color="white" />
          {!noneSelected && (
            <strong style={{ fontSize: '0.825rem' }}>
              [{postData.length}]
            </strong>
          )}
        </Button>
      )}
    </>
  );
}
