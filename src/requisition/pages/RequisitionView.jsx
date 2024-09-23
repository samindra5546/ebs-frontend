import { Fragment, useState } from 'react';
import PageTitle from './../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import RequisitionViewComponent from '../components/requisition-view/RequisitionView';
import useGET from '../hooks/useGet';
import { API } from '../api/endpoints';
import { useUserContext } from '../../context/UserProvider';
import { useParams } from 'react-router-dom';

function RequisitionView() {
  const { id: rId } = useParams();

  const [requisitionId, setRequisitionId] = useState(rId);

  const { REQUISITION_TITLE__TXT, REQUISITION_VIEW__TXT } = BREADCRUMB_TEXT;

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
    apiEndpoint: `${API.GET_REQUISITION__URL}/${requisitionId}`,
    isEnable: requisitionId ? true : false
  });

  const approversUsers = approversDropdownData?.data?.map((user) => ({
    ...user,
    label: `${user?.name} <${user?.email}>`,
    value: user?.id
  }));

  const notifyToUsers = notifyToDropdownData?.data?.map((user) => ({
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
      options: approversUsers,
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
      options: notifyToUsers,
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
      label: 'Attachments'
    }
  ];

  return (
    <Fragment>
      <PageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_VIEW__TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_VIEW__TXT}
              disabledAdd={true}
              disabledFilter={true}
              showCardBadge={requisitionId ? true : false}
              badgeContent={requisitionData?.data?.statusName ?? 'N/A'}
            />

            <RequisitionViewComponent
              formFields={FORM_FIELDS}
              requisitionId={requisitionId}
              requisitionData={requisitionData?.data}
              requisitionDropdownList={requisitionDropdownList}
              approverList={approversUsers}
              notifyToList={notifyToUsers}
              setRequisitionId={setRequisitionId}
              isDataLoading = {requisitionLoading}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default RequisitionView;

