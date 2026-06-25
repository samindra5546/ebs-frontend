import { Button } from 'react-bootstrap';
import { MdDelete, MdLocalPostOffice } from 'react-icons/md';
import { BsCheckAll, BsBan } from 'react-icons/bs';
import { ActionTypeNames } from '../../utils/constants';

const { Pending, Approved, Rejected } = ActionTypeNames;

export default function BulkActionBar({
  isChecker,
  status,
  isPosted,
  postData,
  isUserAllowedToDelete,
  hasBulkDeletePermission,
  hasBulkPostingPermission,
  invoicePostLoading,
  onDelete,
  onPost,
  onApprove,
  onReject
}) {
  if (isPosted) return null;

  if (isChecker) {
    return (
      <>
        {(status === Pending || status === Rejected) && (
          <Button
            size="lg"
            variant="success"
            className="d-flex align-items-center justify-content-center gap-1"
            onClick={onApprove}>
            <strong>Approve</strong>
            <BsCheckAll color="white" />
            {postData?.length > 0 && (
              <strong style={{ fontSize: '0.825rem' }}>
                [{postData.length}]
              </strong>
            )}
          </Button>
        )}
        {(status === Pending || status === Approved) && (
          <Button
            size="lg"
            variant="danger"
            className="d-flex align-items-center justify-content-center gap-1"
            onClick={onReject}>
            <strong>Reject</strong>
            <BsBan color="white" />
            {postData?.length > 0 && (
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
          disabled={!isUserAllowedToDelete}
          size="lg"
          variant="danger"
          className="d-flex align-items-center justify-content-center gap-1"
          onClick={onDelete}>
          <strong>Delete</strong>
          <MdDelete color="white" />
          {postData?.length > 0 && (
            <strong style={{ fontSize: '0.825rem' }}>
              [{postData.length}]
            </strong>
          )}
        </Button>
      )}
      {status === Approved && hasBulkPostingPermission && (
        <Button
          disabled={invoicePostLoading}
          size="lg"
          variant="primary"
          className="d-flex align-items-center justify-content-center gap-1"
          onClick={onPost}>
          <strong>Post</strong>
          <MdLocalPostOffice color="white" />
          {postData?.length > 0 && (
            <strong style={{ fontSize: '0.825rem' }}>
              [{postData.length}]
            </strong>
          )}
        </Button>
      )}
    </>
  );
}

