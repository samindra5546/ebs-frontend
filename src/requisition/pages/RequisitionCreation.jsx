import { Fragment } from 'react'
import PageTitle from './../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import RequisitionCreateOrUpdate from '../components/requisition-creation/RequisitionCreateOrUpdate';
import { API } from '../../accounting/api/endpoints';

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
    options: [
      { label: 'Purchase', value: 1 },
      { label: 'Payment', value: 2 }
    ],
    dataLabel: 'label',
    dataValue: 'value',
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
    required: true,
    options: [
      { label: 'High', value: 1 },
      { label: 'Low', value: 2 }
    ],
    dataLabel: 'label',
    dataValue: 'value'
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
    // inputDisable: true,
    // async url option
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
    // asyncOptionsUrl: API.GetDropdownForUsers,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Enter Email',
    required: true
  },
  // ApprovedDate
  {
    type: 'date',
    name: "approvedDate",
    label: "Approved Date",
    placeholder: "Approved Date",
    required: true,
  },
  // Attachment
  {
    type: 'text',
    name: "attachment",
    label: "Attachment",
    placeholder: 'Attachment',
  },
];

function RequisitionCreation() {
  const {
    REQUISITION_TITLE__TXT, REQUISITION_CREATION__TXT } = BREADCRUMB_TEXT;

  return (
    <Fragment>
      <PageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_CREATION__TXT}
      />

      <div className='row'>
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_CREATION__TXT}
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

            <RequisitionCreateOrUpdate formFields={FORM_FIELDS} />
          </div>

        </div>
      </div>
    </Fragment>
  )
}

export default RequisitionCreation