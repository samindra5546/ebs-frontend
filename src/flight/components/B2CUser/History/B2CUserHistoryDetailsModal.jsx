import { Modal } from 'react-bootstrap';
import { FadeLoader } from 'react-spinners';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import CustomTable from '../../Common/TableComponents/CustomTable';

export default function B2CUserHistoryDetailsModal({
  show,
  handleClose,
  isLoading = false
}) {
  const paymentHistory = [];
  const tableColumns = [
    {
      field: 'claimId',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'claimDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'claimAmount'
    },
    {
      field: 'transactionDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'paymentDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'paymentAmount'
    },
    {
      field: 'paymentSource'
    },
    {
      field: 'paymentGatewayName'
    },
    {
      field: 'transactionReferenceNumber',
      headerName: 'Reference Number'
    },
    {
      field: 'remarks'
    }
  ];
  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>B2C User History Details</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {isLoading ? (
          <div className="container-fluid py-5 d-flex justify-content-center align-items-center ">
            <FadeLoader color="#9568ff" size={30} loading={true} />
          </div>
        ) : (
          <div>
            <h4 className="card-title">Group Fare Booking Info</h4>
            <hr />
            <h4>Booking Customer Info</h4>
            <div className="row">
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Customer Name</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Omar Faruque Shamim"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">
                  Customer Phone
                </label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="+8801740210517"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">
                  Customer Email
                </label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="omar.shamim@technonext.com"
                  />
                </div>
              </div>
              <div>
                <hr />
              </div>
              <h4>Booking Info</h4>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Request Date</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="25 Apr, 2024"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Travel Type</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Round Trip"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Journey Date</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="25 May, 2024"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Return Date</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="25 June, 2024"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">From</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="(DAC) Hazrat Shahjala Intl Airport"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">To</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="(JFK) John F Kennedy Intl"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Supplier</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Sabre"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">
                  Number Of Travelers
                </label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="3"
                  />
                </div>
              </div>
              <div className="row col-md-12">
                <label className="col-sm-2 me-4 pe-1 col-form-label">
                  Service Description
                </label>
                <div className="col-sm-8">
                  <textarea
                    type="text"
                    readOnly
                    rows={4}
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Group Fares means fares for a party of ten (10) passengers or more travelling on the same flights where a special fare has been issued by our group travel department."
                  />
                </div>
              </div>
              <div className="row col-md-12">
                <label className="col-sm-2 me-4 pe-1 col-form-label">
                  Terms And Conditions
                </label>
                <div className="col-sm-8">
                  <textarea
                    type="text"
                    readOnly
                    rows={4}
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Group Fares means fares for a party of ten (10) passengers or more travelling on the same flights where a special fare has been issued by our group travel department."
                  />
                </div>
              </div>
              <div className="row col-md-12">
                <label className="col-sm-2 me-4 pe-1 col-form-label">Remarks</label>
                <div className="col-sm-8">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Remarks"
                  />
                </div>
              </div>
              <div>
                <hr />
              </div>
              <h4>Cabin Class Information</h4>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Class Name</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Economy"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">
                  Number Of Tickets
                </label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="2"
                  />
                </div>
              </div>
              <div>
                <hr />
              </div>
              <h4>Payment Details</h4>
              <div className="row col-md-12 justify-content-end">
                <label className="col-sm-3 col-form-label">
                  Total Supplier Cost
                </label>
                <div className="col-sm-3">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="5555555555555555"
                  />
                </div>
              </div>
              <div className="row col-md-12 justify-content-end">
                <label className="col-sm-3 col-form-label">
                  Total Selling Price
                </label>
                <div className="col-sm-3">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="10000000000000000"
                  />
                </div>
              </div>
              <div className="row col-md-12 justify-content-end">
                <label className="col-sm-3 col-form-label">
                  Total Discount
                </label>
                <div className="col-sm-3">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="1111111111111111"
                  />
                </div>
              </div>
              <div className="row col-md-12 justify-content-end">
                <label className="col-sm-3 col-form-label">
                  Net Invoice Amount
                </label>
                <div className="col-sm-3">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="8888888888888889"
                  />
                </div>
              </div>
              <div className="row col-md-12 justify-content-end">
                <label className="col-sm-3 col-form-label">
                  Total Paid Amount
                </label>
                <div className="col-sm-3">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="0"
                  />
                </div>
              </div>
              <div className="row col-md-12 justify-content-end">
                <label className="col-sm-3 col-form-label">
                  Total Due Amount
                </label>
                <div className="col-sm-3">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="8888888888888889"
                  />
                </div>
              </div>
              <div className="row col-md-12 justify-content-end">
                <label className="col-sm-3 col-form-label">Gross Margin</label>
                <div className="col-sm-3">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="3333333333333334"
                  />
                </div>
              </div>
              <div>
                <hr />
              </div>
              <h4>Travellers Information</h4>
              <h6 className="m-0">
                <u>Traveller 1:</u>
              </h6>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Name</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Nazmul Islam"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Date Of Birth</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="07 Sep, 2005"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Nationality</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Bangladeshi"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">
                  Passport Number
                </label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="BHYT87644567898"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">
                  Passport Expire Date
                </label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="10 Dec, 2040"
                  />
                </div>
              </div>
              <div>
                <hr />
              </div>
              <h6 className="m-0">
                <u>Traveller 2:</u>
              </h6>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Name</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Nazmul Islam"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Date Of Birth</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="07 Sep, 2005"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">Nationality</label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="Bangladeshi"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">
                  Passport Number
                </label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="BHYT87644567898"
                  />
                </div>
              </div>
              <div className="row col-md-6">
                <label className="col-sm-5 col-form-label">
                  Passport Expire Date
                </label>
                <div className="col-sm-7">
                  <input
                    type="text"
                    readOnly
                    className="form-control-plaintext py-1.5 fw-bold"
                    value="10 Dec, 2040"
                  />
                </div>
              </div>
            </div>
            <hr />
            <div className="table-container">
              <CustomTable columns={tableColumns} data={paymentHistory} />
            </div>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
