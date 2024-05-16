import { Modal, Table } from 'react-bootstrap';
import { FadeLoader } from 'react-spinners';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import CustomTable from '../../Common/TableComponents/CustomTable';

export default function B2CUserHistoryDetailsModal({
  show,
  handleClose,
  isLoading = false
}) {
  const paymentHistory = [{}];
  const tableColumns = [
    {
      field: 'claimId',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center',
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
            <Table borderless>
              <tbody>
                <tr>
                  <td colSpan={4}>
                    <h5>Group Fare Booking Info</h5>
                    <hr className="my-1" />
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Booking Customer Info</p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Customer Name</span> :
                  </td>
                  <td>Omar Faruque Shamim</td>
                  <td className="d-flex justify-content-between">
                    <span>Customer Phone</span> :
                  </td>
                  <td>+8801740210517</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span> Customer Email</span> :
                  </td>
                  <td>omar.shamim@technonext.com</td>
                </tr>
                <tr>
                  <td colSpan={4}>
                    <div>
                      <hr className="my-1" />
                    </div>
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Booking Info</p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Request ID</span> :
                  </td>
                  <td>RXT23435335543</td>
                  <td className="d-flex justify-content-between">
                    <span>Booking ID</span> :
                  </td>
                  <td>+RXT23435335543</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Request Date</span> :
                  </td>
                  <td>25 Apr, 2024</td>
                  <td className="d-flex justify-content-between">
                    <span>Travel Type</span> :
                  </td>
                  <td>One Way</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Journey Date</span> :
                  </td>
                  <td>25 Apr, 2024</td>
                  <td className="d-flex justify-content-between">
                    <span>Return Type</span> :
                  </td>
                  <td>25 Apr, 2024</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>From</span> :
                  </td>
                  <td>(DAC) Hazrat Shahjalal Intl Airport</td>
                  <td className="d-flex justify-content-between">
                    <span>To</span> :
                  </td>
                  <td>(JFK) John F Kennedy Intl</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Supplier</span> :
                  </td>
                  <td>Sabre</td>
                  <td className="d-flex justify-content-between">
                    <span>Number Of Travelers :</span> :
                  </td>
                  <td>3</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Service Description</span> :
                  </td>
                  <td
                    colSpan={3}
                    style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                    Group Fares means fares for a party of ten (10) passengers
                    or more travelling on the same flights where a special fare
                    has been issued by our group travel department
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Terms & Conditions</span> :
                  </td>
                  <td
                    colSpan={3}
                    style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                    Group Fares means fares for a party of ten (10) passengers
                    or more travelling on the same flights where a special fare
                    has been issued by our group travel department
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Remarks</span> :
                  </td>
                  <td
                    colSpan={3}
                    style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                    Remarks
                  </td>
                </tr>
                <tr>
                  <td colSpan={4}>
                    <div>
                      <hr className="my-1" />
                    </div>
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Cabin Class Information</p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Class Name</span> :
                  </td>
                  <td>Economy</td>
                  <td className="d-flex justify-content-between">
                    <span>Number Of Travelers</span> :
                  </td>
                  <td>2</td>
                </tr>
                <tr>
                  <td colSpan={4}>
                    <div>
                      <hr className="my-1" />
                    </div>
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Travellers Information</p>
                    </div>
                    <h6 className="m-0">
                      <u>Traveller 1:</u>
                    </h6>
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Name</span> :
                  </td>
                  <td>Nazmul Islam</td>
                  <td className="d-flex justify-content-between">
                    <span>Date Of Birth</span> :
                  </td>
                  <td>07 Sep, 2005</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Nationality</span> :
                  </td>
                  <td>Bangladeshi</td>
                  <td className="d-flex justify-content-between">
                    <span>Passport Number</span> :
                  </td>
                  <td>BHYT87644567898</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Passport Expiry Date &nbsp;</span> :
                  </td>
                  <td>10 Jan, 2030</td>
                </tr>
                <tr>
                  <td colSpan={4}>
                    <div>
                      <hr className="my-1" />
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Name</span> :
                  </td>
                  <td>Nazmul Islam</td>
                  <td className="d-flex justify-content-between">
                    <span>Date Of Birth</span> :
                  </td>
                  <td>07 Sep, 2005</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Nationality</span> :
                  </td>
                  <td>Bangladeshi</td>
                  <td className="d-flex justify-content-between">
                    <span>Passport Number</span> :
                  </td>
                  <td>BHYT87644567898</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Passport Expiry Date</span> :
                  </td>
                  <td>10 Jan, 2030</td>
                </tr>
                <tr>
                  <td colSpan={4}>
                    <div>
                      <hr className="my-1" />
                    </div>
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Payment Details</p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>{' '}
                  <td className="d-flex justify-content-between">
                    <span>Total Supplier Cost</span> :
                  </td>
                  <td>46574546</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>{' '}
                  <td className="d-flex justify-content-between">
                    <span>Total Discount</span> :
                  </td>
                  <td>3423545</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>{' '}
                  <td className="d-flex justify-content-between">
                    <span>Net Invoice Amount</span> :
                  </td>
                  <td>453</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>{' '}
                  <td className="d-flex justify-content-between">
                    <span>Total Paid Amount</span> :
                  </td>
                  <td>543322</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>{' '}
                  <td className="d-flex justify-content-between">
                    <span>Total Due Amount</span> :
                  </td>
                  <td>3333332</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>{' '}
                  <td className="d-flex justify-content-between">
                    <span>Gross Margin</span> :
                  </td>
                  <td>34</td>
                </tr>
              </tbody>
            </Table>
            <hr className="my-1" />
            <div className="previous-invoice-registry-table-container">
              <CustomTable columns={tableColumns} data={paymentHistory} />
            </div>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
