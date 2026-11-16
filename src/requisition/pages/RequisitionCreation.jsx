// --- third-party packages ---
import { Fragment, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import RequisitionCreateOrUpdate from '@requisition/components/requisition-creation/RequisitionCreateOrUpdate';
import useGET from '@requisition/hooks/useGet';
import useReturnToDashboard from '@requisition/hooks/useReturnToDashboard';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';
import { REQUISITION_CREATION__ROUTE_PATH } from '@requisition/utils/routePathName';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import useAccountingGET from '@accounting/hooks/use-get.hook';

const {
  REQUISITION_TITLE__TXT,
  REQUISITION_CREATION__TXT,
  REQUISITION_UPDATE__TXT
} = BREADCRUMB_TEXT;

function RequisitionCreation() {
  const { userData } = useUserContext();
  const { id: rId } = useParams();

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
  const [setEditReqId] = useState(requisitionId);

  const navigate = useNavigate();
  const returnToDashboard = useReturnToDashboard();

  const { data: requisitionDropdownData } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_DROPDOWN__URL}`,
    queryParams: {
      createdBy: userData?.id
    }
  });

  const requisitionDropdownList = requisitionDropdownData?.data?.map(
    (requisition) => {
      return {
        id: requisition?.id,
        label: requisition?.code,
        value: requisition?.code
      };
    }
  );

  const { data: requisitionPriorityData } = useGET({
    apiEndpoint: API.GET_REQUISITION_PRIORITY_DROPDOWN__URL
  });

  // Departments live on the ACCOUNTING service since 2026-11-16 (the
  // requisition service no longer has a Department controller).
  const { data: requisitionDeptData } = useAccountingGET(
    ACCOUNTING_API.DEPARTMENT_INFO_DROPDOWN
  );

  const { data: requisitionTypeData } = useGET({
    apiEndpoint: API.GET_REQUISITION_TYPE_DROPDOWN__URL
  });

  //get all approvers
  const { data: approversData } = useGET({
    apiEndpoint: API.GET_APPROVER_USERS
  });

  //get all notify to
  const { data: notifyToData } = useGET({
    apiEndpoint: API.GET_NOTIFY_TO_USERS
  });

  const { data: requisitionData, isLoading: requisitionLoading } = useGET({
    apiEndpoint: `${API.GET_REQUISITION__URL}/${requisitionId}`,
    isEnable: !!requisitionId
  });

  const allApprovers = approversData?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.email}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  const allNotifyTo = notifyToData?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.email}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  const FORM_FIELDS = [
    // Requisition Code
    {
      type: 'text',
      name: 'requisitionCode',
      label: 'Requisition Code',
      placeholder: 'System Generated Code',
      disabled: true
    },
    // RequisitionDate
    {
      type: 'datePicker',
      name: 'requisitionDate',
      label: 'Requisition Date',
      placeholder: 'Requisition Date',
      disabled: true,
      required: true
    },
    // Subject
    {
      type: 'text',
      name: 'subject',
      label: 'Subject',
      placeholder: 'Subject',
      required: true,
      // Subject renders full width while its neighbours are half width, so the
      // default 4/12 label column would sit twice as far right as theirs. 2/12
      // of a full-width row ends where 4/12 of a half-width row does, which is
      // also what the hand-written `col-lg-2` labels on Details/Attachment use.
      labelCol: 2
    },
    // RequisitionType
    {
      name: 'requisitionType',
      type: 'searchableDropdown',
      label: 'Requisition Type',
      placeholder: 'Select Requisition Type',
      options: requisitionTypeData?.data,
      required: true
    },
    // Priority
    {
      name: 'priority',
      type: 'searchableDropdown',
      label: 'Priority',
      placeholder: 'Select Priority',
      options: requisitionPriorityData?.data
    },
    // RequiredDate
    {
      type: 'datePicker',
      name: 'requiredDate',
      label: 'Required Date',
      placeholder: 'Required Date',
      required: true
    },
    // Department
    {
      name: 'departmentId',
      label: 'Department',
      placeholder: 'Select Department',
      options: requisitionDeptData?.data,
      required: true,
      type: 'searchableDropdown'
    },
    // Approver / Notify To dropdowns - commented out for now (not deleted).
    // The validation rules are commented out in validation/requisition-schema.js.
    // // ApprovedBy
    // {
    //   label: 'Approver',
    //   name: 'approvedBy',
    //   type: 'dropdown',
    //   options: allApprovers,
    //   dataLabel: 'name',
    //   dataValue: 'id',
    //   placeholder: 'Enter Email',
    //   required: true
    // },
    // // NotifyTo
    // {
    //   label: 'Notify To',
    //   name: 'notifyTo',
    //   type: 'dropdown',
    //   options: allNotifyTo,
    //   dataLabel: 'name',
    //   dataValue: 'id',
    //   placeholder: 'Enter Email',
    //   required: true
    // },
    // Remarks
    {
      type: 'text',
      name: 'remarks',
      label: 'Remarks',
      placeholder: 'Remarks'
    },
    // Attachment
    {
      type: 'text',
      name: 'attachment',
      label: 'Attachment',
      placeholder: 'Attachment'
      // required: false
    }
  ];

  return (
    <Fragment>
      <AccPageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={
          requisitionId ? REQUISITION_UPDATE__TXT : REQUISITION_CREATION__TXT
        }
        // Update mode only: creating is reached straight from the menu, where
        // a back arrow would just walk the user out of the module.
        isBack={Boolean(requisitionId)}
        // Explicit destination rather than AccPageTitle's default navigate(-1).
        // The dashboard's Edit action is the ONLY way into update mode, so the
        // origin is always the dashboard - and going there by name also holds
        // up when there is no history to step back through (a bookmarked or
        // refreshed /requisition-creation/:id), where navigate(-1) would leave
        // the app entirely.
        //
        // Null in create mode on purpose: AccPageTitle renders the arrow on
        // `!!isBack || !!isBackCallback`, so a non-null callback here would put
        // the arrow back on the create screen.
        //
        // Back to the status tile and page the dashboard opened this from.
        isBackCallback={requisitionId ? returnToDashboard : null}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={
                requisitionId
                  ? REQUISITION_UPDATE__TXT
                  : REQUISITION_CREATION__TXT
              }
              // `disabledAdd` HIDES the button in CommonCardHeader (it renders
              // on `!disabledAdd`), it does not grey it out. True in both modes:
              // pointless while creating, and unwanted on update - a new
              // requisition is started from the Dashboard/sidebar instead.
              //
              // `handleAdd` stays even though nothing can call it while the
              // button is hidden: CommonCardHeader's onClick is a bare
              // `handleAdd()`, so flipping this flag back without it would
              // throw. This keeps re-enabling a one-word change.
              handleAdd={() => navigate(REQUISITION_CREATION__ROUTE_PATH)}
              disabledAdd={true}
              disabledFilter={true}
              // Inverted before: the badge shows the requisition's STATUS,
              // which only exists once there is a requisition to load - yet it
              // was gated on `!requisitionId`, so it appeared only while
              // creating (where it could read nothing but 'N/A') and was hidden
              // on update, the one screen where the status is real.
              showCardBadge={Boolean(requisitionId)}
              badgeContent={requisitionData?.data?.statusName ?? 'N/A'}
            />

            <RequisitionCreateOrUpdate
              formFields={FORM_FIELDS}
              requisitionId={requisitionId}
              requisitionData={requisitionData?.data}
              requisitionDropdownList={requisitionDropdownList}
              approversList={allApprovers}
              notifyByList={allNotifyTo}
              setEditReqId={setEditReqId}
              isDataLoading={requisitionId ? requisitionLoading : false}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default RequisitionCreation;
