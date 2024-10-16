import { Fragment, useEffect, useState } from 'react';
import PageTitle from './../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import RequisitionCreateOrUpdate from '../components/requisition-creation/RequisitionCreateOrUpdate';
import useGET from '../hooks/useGet';
import { API } from '../api/endpoints';
import { useParams, useNavigate } from 'react-router-dom';
import { useUserContext } from './../../context/UserProvider';
import { REQUISITION_CREATION__ROUTE_PATH } from '../utils/routePathName';

const {
  REQUISITION_TITLE__TXT,
  REQUISITION_CREATION__TXT,
  REQUISITION_UPDATE__TXT
} = BREADCRUMB_TEXT;

function RequisitionCreation() {
  const { userData } = useUserContext();
  const { id: rId } = useParams();

  const [requisitionId, setRequisitionId] = useState(rId);
  const [setEditReqId] = useState(requisitionId);

  const navigate = useNavigate();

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

  const { data: requisitionDeptData } = useGET({
    apiEndpoint: API.DROPDOWN_FOR_DEP
  });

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
    isEnable: requisitionId ? true : false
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
      required: false,
      disabled: true
    },
    // RequisitionDate
    {
      type: 'date',
      name: 'requisitionDate',
      label: <span style={{ paddingRight: '5px' }}>Requisition Date</span>,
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
      required: true
    },
    // RequisitionType
    {
      name: 'requisitionType',
      type: 'dropdown',
      label: <span style={{ paddingRight: '5px' }}>Requisition Type</span>,
      placeholder: 'Select Requisition Type',
      options: requisitionTypeData?.data,
      dataLabel: 'name',
      dataValue: 'id',
      required: true
    },
    // Priority
    {
      name: 'priority',
      type: 'dropdown',
      label: <span style={{ paddingRight: '5px' }}>Priority</span>,
      placeholder: 'Select Priority',
      options: requisitionPriorityData?.data,
      dataLabel: 'name',
      dataValue: 'id'
      // required: true
    },
    // RequiredDate
    {
      type: 'date',
      name: 'requiredDate',
      label: <span style={{ paddingRight: '5px' }}>Required Date</span>,
      placeholder: 'Required Date',
      required: true,
      minDate: new Date()
    },
    // Department
    {
      name: 'department',
      label: <span style={{ paddingRight: '5px' }}>Department</span>,
      placeholder: 'Select Department',
      options: requisitionDeptData?.data,
      dataLabel: 'name',
      dataValue: 'name',
      required: true,
      type: 'dropdown'
    },
    // ApprovedBy
    {
      label: 'Approved By',
      name: 'approvedBy',
      type: 'dropdown',
      options: allApprovers,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Enter Email',
      required: true
    },
    // NotifyTo
    {
      label: 'Notify To',
      name: 'notifyTo',
      type: 'dropdown',
      options: allNotifyTo,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Enter Email',
      required: true
    },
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
      placeholder: 'Attachment',
      required: false
    }
  ];

  return (
    <Fragment>
      <PageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={
          requisitionId ? REQUISITION_UPDATE__TXT : REQUISITION_CREATION__TXT
        }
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
              handleAdd={() => navigate(REQUISITION_CREATION__ROUTE_PATH)}
              disabledAdd={requisitionId ? false : true}
              disabledFilter={true}
              showCardBadge={requisitionId ? true : false}
              badgeContent={requisitionData?.data?.statusName ?? 'N/A'}
            />

            <RequisitionCreateOrUpdate
              formFields={FORM_FIELDS}
              requisitionId={requisitionId}
              requisitionData={requisitionData?.data}
              requisitionDropdownList={requisitionDropdownList}
              approversList={allApprovers}
              notifyByList={allNotifyTo}
              setRequisitionId={setRequisitionId}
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

