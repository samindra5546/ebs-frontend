import { Fragment } from 'react';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import RequisitionApprovalComponent from '../components/requisition-approval/RequisitionApproval';
import useGET from '../hooks/useGet';
import { API } from '../api/endpoints';
import { useUserContext } from '../../context/UserProvider';
import { useNavigate, useParams } from 'react-router-dom';
import { REQUISITION_DASHBOARD__ROUTE_PATH } from '../utils/routePathName';

function RequisitionApproval() {
  const { id: rId } = useParams();
  const navigate = useNavigate();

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

  const { userData } = useUserContext();

  const { data: requisitionDropdownData } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_DROPDOWN__URL}`,
    queryParams: {
      approvedBy: userData?.id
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

  const { data: requisitionTypeData } = useGET({
    apiEndpoint: API.GET_REQUISITION_TYPE_DROPDOWN__URL
  });

  // -- approvers dropdown data
  const { data: approversDropdownData } = useGET({
    apiEndpoint: API.GET_APPROVER_USERS
  });

  // -- notify to dropdown data
  const { data: notifyToDropdownData } = useGET({
    apiEndpoint: API.GET_NOTIFY_TO_USERS
  });

  const { data: requisitionData, isLoading: requisitionLoading } = useGET({
    apiEndpoint: `${API.GET_REQUISITION__URL}/${requisitionId}`
    // isEnable: requisitionId ? true : false
  });

  const approverUsers = approversDropdownData?.data?.map((user) => ({
    ...user,
    label: `${user?.name} <${user?.email}>`,
    value: user?.id
  }));

  const notifyUsers = notifyToDropdownData?.data?.map((user) => ({
    ...user,
    label: `${user?.name} <${user?.email}>`,
    value: user?.id
  }));

  const FORM_FIELDS = [
    // Requisition Code
    {
      type: 'text',
      name: 'requisitionCode',
      label: 'Requisition Code',
      placeholder: 'System Generated Code',
      required: false,
      disabled: true
    },
    // RequisitionDate
    {
      type: 'date',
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
      disabled: true
    },
    // RequisitionType
    {
      name: 'requisitionType',
      type: 'dropdown',
      label: 'Requisition Type',
      placeholder: 'Select Requisition Type',
      options: requisitionTypeData?.data,
      dataLabel: 'name',
      dataValue: 'id',
      required: true,
      disabled: true
    },
    // Priority
    {
      name: 'priority',
      type: 'dropdown',
      label: 'Priority',
      placeholder: 'Select Priority',
      options: requisitionPriorityData?.data,
      dataLabel: 'name',
      dataValue: 'id',
      // required: true,
      disabled: true
    },
    // RequiredDate
    {
      type: 'date',
      name: 'requiredDate',
      label: 'Required Date',
      placeholder: 'Required Date',
      required: true,
      disabled: true
    },
    // Department
    {
      type: 'text',
      name: 'department',
      label: 'Department',
      placeholder: 'Department',
      required: true,
      disabled: true
    },
    // ApprovedBy
    {
      label: 'Approved By',
      name: 'approvedBy',
      type: 'dropdown',
      options: approverUsers,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Enter Email',
      required: true,
      disabled: true
    },
    // NotifyTo
    {
      label: 'Notify To',
      name: 'notifyTo',
      type: 'dropdown',
      options: notifyUsers,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Enter Email',
      required: true,
      disabled: true
    },
    // Remarks
    {
      type: 'text',
      name: 'remarks',
      label: 'Remarks',
      placeholder: 'Remarks',
      disabled: true
    },
    // Attachment
    {
      type: 'text',
      name: 'attachment',
      label: 'Attachment',
      placeholder: 'Attachment'
    }
  ];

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
        isBackCallback={
          requisitionId
            ? () => navigate(REQUISITION_DASHBOARD__ROUTE_PATH)
            : null
        }
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_APPROVAL__TXT}
              disabledAdd={true}
              disabledFilter={true}
              showCardBadge={requisitionId ? true : false}
              badgeContent={requisitionData?.data?.statusName ?? ''}
            />

            <RequisitionApprovalComponent
              formFields={FORM_FIELDS}
              requisitionId={requisitionId}
              requisitionData={requisitionData?.data}
              requisitionDropdownList={requisitionDropdownList}
              approversList={approverUsers}
              notifyToList={notifyUsers}
              isDataLoading = {requisitionLoading}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default RequisitionApproval;

