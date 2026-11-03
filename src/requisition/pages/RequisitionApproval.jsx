// --- third-party packages ---
import { Fragment } from 'react';
import { useParams } from 'react-router-dom';

// --- @requisition module ---
import RequisitionApprovalComponent from '@requisition/components/requisition-approval/RequisitionApproval';
import useRequisitionRecord from '@requisition/hooks/useRequisitionRecord';
import useReturnToDashboard from '@requisition/hooks/useReturnToDashboard';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';

function RequisitionApproval() {
  const { id: rId } = useParams();
  const returnToDashboard = useReturnToDashboard();

  /**
   * Derived from the route, NOT `useState(rId)`.
   *
   * `/requisition-creation` and `/requisition-creation/:id` render this same
   * component, and react-router does not key routes by pathname - so the
   * instance is reused and a `useState` initialiser never re-runs. Verified in
   * a browser: navigating from `/:id` to the id-less route left `useParams().id`
   * undefined while the state still held the old id, so the page stayed in
   * UPDATE mode showing the previous requisition. Browser Back hit the same
   * trap, not just the header's Add button.
   *
   * The `setRequisitionId` that used to come with it was dead - it was passed
   * down but no child ever destructured it - so there is nothing to preserve
   * by keeping this in state.
   */
  const requisitionId = rId;

  const { REQUISITION_TITLE__TXT, REQUISITION_APPROVAL__TXT } = BREADCRUMB_TEXT;

  // Same record + lists as the View page; both screens show it read-only.
  const record = useRequisitionRecord(requisitionId);

  return (
    <Fragment>
      <AccPageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_APPROVAL__TXT}
        // Only when an :id is present. This route has an id-less variant too
        // (RequisitionRoutes.jsx registers both), reached straight from the
        // menu, where a back arrow would just walk the user out of the module -
        // same split as RequisitionCreation.jsx. RequisitionView needs no such
        // guard because /view is only ever registered with an :id.
        isBack={Boolean(requisitionId)}
        // Explicit destination rather than AccPageTitle's default navigate(-1):
        // the dashboard's Approve action is the only way into the :id form, and
        // naming the destination also holds up on a bookmarked or refreshed
        // URL, where navigate(-1) would leave the app entirely.
        //
        // Null without an id on purpose: AccPageTitle renders the arrow on
        // `!!isBack || !!isBackCallback`, so a non-null callback here would put
        // the arrow back on the id-less screen.
        //
        // Back to the status tile and page the dashboard opened this from.
        isBackCallback={requisitionId ? returnToDashboard : null}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* The card header lives in the component, beside the form it
                belongs to. */}
            <RequisitionApprovalComponent
              title={REQUISITION_APPROVAL__TXT}
              requisitionId={requisitionId}
              {...record}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default RequisitionApproval;
