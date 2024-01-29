import { Fragment, useEffect, useState } from 'react'
import PageTitle from './../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import RequisitionCreateOrUpdate from '../components/requisition-creation/RequisitionCreateOrUpdate';
import useGET from '../hooks/useGet';
import { API } from '../api/endpoints';
import { useParams } from 'react-router-dom';
import { useUserContext } from './../../context/UserProvider';

const {
  REQUISITION_TITLE__TXT,
  REQUISITION_CREATION__TXT,
  REQUISITION_UPDATE__TXT
} = BREADCRUMB_TEXT;

function RequisitionCreation() {
  const { userData } = useUserContext();
  const { id: rId } = useParams();

  const [requisitionId, setRequisitionId] = useState(rId)
  const [editReqId, setEditReqId] = useState(requisitionId);

  const { data: requisitionDropdownData } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_DROPDOWN__URL}`,
    queryParams: {
      createdBy: userData?.id
    }
  });

  const requisitionDropdownList = requisitionDropdownData?.data?.map((requisition) => {
    return {
      id: requisition?.id,
      label: requisition?.code,
      value: requisition?.code,
    }
  })

  const { data: requisitionPriorityData } = useGET({ apiEndpoint: API.GET_REQUISITION_PRIORITY_DROPDOWN__URL,
  });

  const { data: requisitionTypeData } = useGET({ apiEndpoint: API.GET_REQUISITION_TYPE_DROPDOWN__URL });

  const {
    data: userDropdownData,
    isLoading: isUserDropdownLoading
  } = useGET({
    apiEndpoint: API.GET_USER_DROPDOWN__URL
  });

  const { data: requisitionData } = useGET({
    apiEndpoint: `${API.GET_REQUISITION__URL}/${requisitionId}`,
    // isEnable: requisitionId ? true : false
  })

  const users = userDropdownData?.data?.map((user) => ({
    ...user,
    label: user?.name,
    value: user?.id,
  }))

  const FORM_FIELDS = [
    // RequisitionDate
    {
      type: 'date',
      name: "requisitionDate",
      label: "Requisition Date",
      placeholder: "Requisition Date",
      disabled: true,
      required: true,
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
    },
    // Subject 
    {
      type: 'text',
      name: "subject",
      label: "Subject",
      placeholder: 'Subject',
      required: true,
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
      required: true,
    },
    // RequiredDate
    {
      type: 'date',
      name: "requiredDate",
      label: "Required Date",
      placeholder: "Required Date",
      required: true,
    },
    // Department
    {
      type: 'text',
      name: "department",
      label: "Department",
      placeholder: 'Department',
      required: true,
    },
    // Remarks 
    {
      type: 'text',
      name: "remarks",
      label: "Remarks",
      placeholder: 'Remarks',
    },
    // NotifyTo 
    {
      label: 'Notify To',
      name: 'notifyTo',
      type: 'dropdown',
      options: users,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Enter Email',
      required: true
    },
    // ApprovedBy
    {
      label: 'Approved By',
      name: 'approvedBy',
      type: 'dropdown',
      options: users,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Enter Email',
      required: true
    },
    // Attachment
    {
      type: 'text',
      name: "attachment",
      label: "Attachment",
      placeholder: 'Attachment',
    },
  ];

  return (
    <Fragment>
      <PageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={requisitionId
          ? REQUISITION_UPDATE__TXT : REQUISITION_CREATION__TXT}
      />

      <div className='row'>
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={requisitionId
                ? REQUISITION_UPDATE__TXT : REQUISITION_CREATION__TXT}
            // handleAdd={handleAddBtn}
            // handleClose={handleCloseBtn}
            // setSearchLayout={setSearchLayout}
            // searchlayout={searchlayout}
            // showfilter
            // addbtn={addbtn}
            // handleExport={handleExport}
            // enableExport
            // excelIsLoading={excelLoading}
            />

            <RequisitionCreateOrUpdate
              formFields={FORM_FIELDS}
              requisitionId={requisitionId}
              requisitionData={requisitionData?.data} requisitionDropdownList={requisitionDropdownList}
              usersList={users}
              setRequisitionId={setRequisitionId}
              setEditReqId={setEditReqId}
            />
          </div>

        </div>
      </div>
    </Fragment>
  )
}

export default RequisitionCreation