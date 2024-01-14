import { Fragment } from 'react'
import PageTitle from './../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import RequisitionCreateOrUpdate from '../components/requisition-creation/RequisitionCreateOrUpdate';


// request id, 
// Request Date 
// Requisition Type 
// Subject 
// Priority
// Required Date 
// Department 
// Remarks 
// Attachment 
// Notify To 
// Approved by 
// Approved Date
const FORM_FIELDS = [
  {
    labe: "",
    name: "",
    type: '',
    placeholder: ""
  }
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

            <RequisitionCreateOrUpdate />
          </div>

        </div>
      </div>
    </Fragment>
  )
}

export default RequisitionCreation