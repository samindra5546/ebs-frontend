import { Fragment } from 'react'
import PageTitle from './../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import RequisitionApprovalCreate from '../components/requisition-approval/RequisitionApprovalCreate';

const FORM_FIELDS = [
  // requistion id
  {
    type: 'autocomplete',
    name: 'requisitionId',
    label: 'Requisition ID',
    dataLabel: 'requisitionId',
    dataValue: 'requisitionId',
    placeholder: "Enter Requisition ID"
  },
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
    options: [
      { label: 'Purchase', value: 'purchase' },
      { label: 'Payment', value: 'payment' }
    ],
    dataLabel: 'label',
    dataValue: 'value',
    disabled: true,
  },
  // Subject 
  {
    type: 'text',
    name: "subject",
    label: "Subject",
    placeholder: 'Subject',
    disabled: true,
  },
  // Priority
  {
    name: 'priority',
    type: 'dropdown',
    label: 'Priority',
    placeholder: 'Select Priority',
    required: true,
    options: [
      { label: 'High', value: 'high' },
      { label: 'Low', value: 'low' }
    ],
    dataLabel: 'label',
    dataValue: 'value',
    disabled: true,
  },
  // RequiredDate
  {
    type: 'date',
    name: "requiredDate",
    label: "Required Date",
    placeholder: "Required Date",
    required: true,
    disabled: true,
  },
  // Department
  {
    type: 'text',
    name: "department",
    label: "Department",
    placeholder: 'Department',
    required: true,
    disabled: true,
  },
  // Remarks 
  {
    type: 'text',
    name: "remarks",
    label: "Remarks",
    placeholder: 'Remarks',
    disabled: true,
  },
  // NotifyTo 
  {
    label: 'Notify To',
    name: 'notifyTo',
    type: 'dropdown',
    // inputDisable: true,
    // async url option
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Enter Email',
    required: true,
    disabled: true,
  },
  // ApprovedBy
  {
    label: 'Approved By',
    name: 'approvedBy',
    type: 'dropdown',
    // inputDisable: true,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Enter Email',
    required: true,
    disabled: true,
  },
  // ApprovedDate
  {
    type: 'date',
    name: "approvedDate",
    label: "Approved Date",
    placeholder: "Approved Date",
    required: true,
    disabled: true,
  },
  // Attachment
  {
    type: 'text',
    name: "attachment",
    label: "Attachment",
    placeholder: 'Attachment',
  },
];

function RequisitionApproval() {
  const {
    REQUISITION_TITLE__TXT, REQUISITION_APPROVAL__TXT } = BREADCRUMB_TEXT;

  return (
    <Fragment>
      <PageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_APPROVAL__TXT}
      />

      <div className='row'>
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_APPROVAL__TXT}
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

            <RequisitionApprovalCreate formFields={FORM_FIELDS} />
          </div>

        </div>
      </div>
    </Fragment>
  )
}

export default RequisitionApproval