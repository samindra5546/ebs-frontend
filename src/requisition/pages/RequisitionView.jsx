// --- third-party packages ---
import { Fragment } from 'react';
import { useParams } from 'react-router-dom';

// --- @requisition module ---
import RequisitionViewComponent from '@requisition/components/requisition-view/RequisitionView';
import useRequisitionRecord from '@requisition/hooks/useRequisitionRecord';
import useReturnToDashboard from '@requisition/hooks/useReturnToDashboard';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';

function RequisitionView() {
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

  const { REQUISITION_TITLE__TXT, REQUISITION_VIEW__TXT } = BREADCRUMB_TEXT;

  // Same record + lists as the Approval page; both screens show it read-only.
  const record = useRequisitionRecord(requisitionId);

  return (
    <Fragment>
      <AccPageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_VIEW__TXT}
        // Explicit destination rather than AccPageTitle's default navigate(-1).
        // The dashboard's View action is the ONLY route into this page, so the
        // origin is always the dashboard - and going there by name also holds
        // up when there is no history to step back through (a bookmarked or
        // refreshed /requisition/view/:id), where navigate(-1) would leave the
        // app entirely. Same reasoning as RequisitionCreation.jsx.
        //
        // No `isBack` needed alongside it: AccPageTitle renders the arrow on
        // `!!isBack || !!isBackCallback`, and unlike the creation page there is
        // no id-less variant of this route to hide the arrow for - /view always
        // carries an :id, so the arrow always applies.
        //
        // The dashboard hands over its own URL, so this returns to the same
        // status tile and page the requisition was opened from.
        isBackCallback={returnToDashboard}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* The card header lives in the component, which owns Print / PDF. */}
            <RequisitionViewComponent
              title={REQUISITION_VIEW__TXT}
              requisitionId={requisitionId}
              {...record}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default RequisitionView;
