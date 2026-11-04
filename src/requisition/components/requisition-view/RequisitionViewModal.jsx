// --- third-party packages ---
import { Suspense } from 'react';
import { lazy } from '@loadable/component';

// --- @requisition module ---
import useRequisitionRecord from '@requisition/hooks/useRequisitionRecord';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';

// Lazy: RequisitionView carries pdfmake and its embedded font table, which a
// screen that only offers this modal should not download until it is opened.
const RequisitionView = lazy(() => import('./RequisitionView'));

/**
 * Its own component so the record requests start only when the modal opens:
 * react-bootstrap does not mount a hidden modal's children.
 */
function RequisitionViewModalContent({ requisitionId, onClose }) {
  const record = useRequisitionRecord(requisitionId);

  return (
    <Suspense fallback={<Loading />}>
      <RequisitionView
        title={BREADCRUMB_TEXT.REQUISITION_VIEW__TXT}
        requisitionId={requisitionId}
        onClose={onClose}
        {...record}
      />
    </Suspense>
  );
}

/**
 * The /requisition/view/:id screen (details, items, remarks, Print / PDF) in a
 * modal, for pages that reference a requisition without leaving the page.
 *
 * No modal header: the view's own card header carries the title, the status
 * badge and the close X.
 */
export default function RequisitionViewModal({
  show,
  onClose,
  requisitionId,
  testId = 'requisition-view-modal'
}) {
  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="xl"
      bodyClassName="p-0"
      closeOnEscape
      testId={testId}>
      <RequisitionViewModalContent
        requisitionId={requisitionId}
        onClose={onClose}
      />
    </CommonModal>
  );
}
