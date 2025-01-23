import { useQuery } from '@tanstack/react-query';
import { Modal } from 'react-bootstrap';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';
import { notifyError } from '../../../../SharedLayouts/Toaster';

const InvoicePreview = ({
  open = false,
  handleClose = console.log,
  bookingInvoiceId = null,
  invoiceTypeId = null
}) => {
  let invoiceTypeLabel;

  if (invoiceTypeId === 2) {
    invoiceTypeLabel = 'Reissue';
  } else if (invoiceTypeId === 3) {
    invoiceTypeLabel = 'Refund';
  } else {
    invoiceTypeLabel = null;
  }

  const {
    isLoading: reissueInvoiceDataLoading,
    data: { data: reIssueInvoiceData = {} } = {}
  } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForReissueByPassengerForUpdate/${parseInt(bookingInvoiceId)}`,
      bookingInvoiceId
    ],
    {
      enabled: Boolean(bookingInvoiceId) && Boolean(invoiceTypeId === 2),
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const filteredReissueInvoiceData = {
    ...reIssueInvoiceData,
    passengersInfo: reIssueInvoiceData?.passengersInfo?.filter(
      (passenger) => passenger.isChecked
    )
  };

  // Refund
  const {
    isLoading: refundInvoiceDataLoading,
    data: { data: refundInvoiceData = {} } = {}
  } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForRefundByPassengerForUpdate/${parseInt(bookingInvoiceId)}`,
      bookingInvoiceId
    ],
    {
      enabled: Boolean(bookingInvoiceId) && Boolean(invoiceTypeId === 3),
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const calculatePassengerTotalForReissue = (index) => {
    const allPassengers =
      filteredReissueInvoiceData.passengersInfo[index] || {};
    const basePrice = parseFloat(allPassengers.basePurchasePrice) || 0;
    const tax = parseFloat(allPassengers.taxPurchasePrice) || 0;
    const markup = parseFloat(allPassengers.markup) || 0;
    const inBasePrice =
      parseFloat(allPassengers.increasedBasePurchasePrice) || 0;
    const inTaxPrice = parseFloat(allPassengers.increasedTaxPurchasePrice) || 0;
    const penalty = parseFloat(allPassengers.reissuePenalty) || 0;
    const serviceCharge = parseFloat(allPassengers.serviceCharge) || 0;

    return (
      basePrice +
      tax +
      markup +
      inBasePrice +
      inTaxPrice +
      penalty +
      serviceCharge
    );
  };

  const calculatePassengerTotalForRefund = (index) => {
    const allPassengers = refundInvoiceData.passengersInfo[index] || {};
    const basePrice = parseFloat(allPassengers.basePurchasePrice) || 0;
    const tax = parseFloat(allPassengers.taxPurchasePrice) || 0;
    const markup = parseFloat(allPassengers.markup) || 0;
    const discount = parseFloat(allPassengers.discount) || 0;
    const refundPenalty = parseFloat(allPassengers.refundPenalty) || 0;
    const serviceCharge = parseFloat(allPassengers.serviceCharge) || 0;

    return basePrice + tax + markup + discount + refundPenalty + serviceCharge;
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="preview-invoice"
      centered
      backdrop="static"
      // dialogClassName="custom-modal-width"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title id="preview-invoice" className="m-0 p-0">
          {invoiceTypeLabel} Invoice
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="m-0 p-0">
        <div className="p-4">
          {invoiceTypeLabel === 'Reissue' ? (
            <div>
              {reissueInvoiceDataLoading && <CustomLoading />}
              {!filteredReissueInvoiceData.bookingDate ? (
                <div
                  className="alert alert-warning mt-5 text-center"
                  role="alert">
                  No Data Found!
                </div>
              ) : (
                <div>
                  <div className="table-responsive my-2">
                    <table className="table table-information table-borderless">
                      <thead className="d-none">
                        <tr>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <span className="fw-bold">Booking Date: </span>
                            {prettyDateTime(
                              filteredReissueInvoiceData.bookingDate
                            )}
                          </td>
                          <td>
                            <span className="fw-bold">PNR: </span>
                            {filteredReissueInvoiceData.pnr}
                          </td>
                          <td className="text-end">
                            <span className="fw-bold">Airline PNR: </span>
                            {filteredReissueInvoiceData.airlinePNR}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-information table-borderless">
                      <tbody className="title fw-bold">
                        <tr>
                          <td>SL</td>
                          <td className="d-none">bookingPassengerId</td>
                          <td className="d-none">
                            bookingInvoicePassengerDetailId
                          </td>
                          <td>Ticket Number</td>
                          <td>Pax Name</td>
                          <td>Pax Type</td>
                          <td className="text-end">Base Fare</td>
                          <td className="text-end">Tax</td>
                          <td className="text-end">Increase Base</td>
                          <td className="text-end">Increase Tax</td>
                          <td className="text-end">Markup</td>
                          <td className="text-end">Re-issue Penalty</td>
                          <td className="text-end">Service Charge</td>
                          <td className="text-end">Total</td>
                        </tr>
                      </tbody>
                      <tbody>
                        {filteredReissueInvoiceData?.passengersInfo?.map(
                          (_, index) => (
                            <tr key={index + 1}>
                              <td>{index + 1}</td>
                              <td>
                                {
                                  filteredReissueInvoiceData?.passengersInfo[
                                    index
                                  ]?.ticketNumber
                                }
                              </td>
                              <td>
                                {
                                  filteredReissueInvoiceData?.passengersInfo[
                                    index
                                  ]?.passengerName
                                }
                              </td>
                              <td>
                                {
                                  filteredReissueInvoiceData?.passengersInfo[
                                    index
                                  ]?.passengerTypeName
                                }
                              </td>
                              <td className="text-end">
                                {filteredReissueInvoiceData.passengersInfo[
                                  index
                                ].basePurchasePrice?.toLocaleString('en-IN') ??
                                  0}
                              </td>
                              <td className="text-end">
                                {filteredReissueInvoiceData.passengersInfo[
                                  index
                                ].taxPurchasePrice?.toLocaleString('en-IN') ??
                                  0}
                              </td>
                              <td className="text-end">
                                {filteredReissueInvoiceData.passengersInfo[
                                  index
                                ].increasedBasePurchasePrice?.toLocaleString(
                                  'en-IN'
                                ) ?? 0}
                              </td>
                              <td className="text-end">
                                {filteredReissueInvoiceData.passengersInfo[
                                  index
                                ].increasedTaxPurchasePrice?.toLocaleString(
                                  'en-IN'
                                ) ?? 0}
                              </td>
                              <td className="text-end">
                                {filteredReissueInvoiceData.passengersInfo[
                                  index
                                ].markup?.toLocaleString('en-IN') ?? 0}
                              </td>
                              <td className="text-end">
                                {filteredReissueInvoiceData.passengersInfo[
                                  index
                                ].reissuePenalty?.toLocaleString('en-IN') ?? 0}
                              </td>
                              <td className="text-end">
                                {filteredReissueInvoiceData.passengersInfo[
                                  index
                                ].serviceCharge?.toLocaleString('en-IN') ?? 0}
                              </td>

                              <td className="text-end">
                                {calculatePassengerTotalForReissue(index)}
                              </td>
                            </tr>
                          )
                        )}
                        <tr>
                          <td colSpan={12} style={{ height: '40px' }}></td>
                        </tr>
                        <tr>
                          <td colSpan={9}></td>
                          <td className="fw-bold" colSpan={2}>
                            Sub Total
                          </td>
                          <td className="text-end fw-bold">
                            {filteredReissueInvoiceData?.subTotal}
                          </td>
                        </tr>
                        <tr>
                          <td colSpan={9}></td>
                          <td className="fw-bold" colSpan={2}>
                            Convenience Fee(%)
                          </td>
                          <td className="text-end fw-bold">
                            {filteredReissueInvoiceData.convenienceFeeRate}
                          </td>
                        </tr>
                        <tr>
                          <td colSpan={9}></td>
                          <td className="fw-bold" colSpan={2}>
                            Grand Total
                          </td>
                          <td className="text-end fw-bold">
                            {filteredReissueInvoiceData?.grandTotal}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p>Remarks: {filteredReissueInvoiceData?.remarks || 'N/A'}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="">
              {refundInvoiceDataLoading && <CustomLoading />}
              {!refundInvoiceData.bookingDate ? (
                <div
                  className="alert alert-warning mt-5 text-center"
                  role="alert">
                  No Data Found!
                </div>
              ) : (
                <div>
                  <div className="table-responsive my-2">
                    <table className="table table-information table-borderless">
                      <thead className="d-none">
                        <tr>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <span className="fw-bold">Booking Date: </span>
                            {prettyDateTime(refundInvoiceData.bookingDate)}
                          </td>
                          <td>
                            <span className="fw-bold">PNR: </span>
                            {refundInvoiceData.pnr}
                          </td>
                          <td className="text-end">
                            <span className="fw-bold">Airline PNR: </span>
                            {refundInvoiceData.airlinePNR}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-information table-borderless">
                      <tbody className="title fw-bold">
                        <tr>
                          <td>SL</td>
                          <td className="d-none">bookingPassengerId</td>
                          <td className="d-none">
                            bookingInvoicePassengerDetailId
                          </td>
                          <td>Ticket Number</td>
                          <td>Pax Name</td>
                          <td>Pax Type</td>
                          <td className="text-end">Base Fare</td>
                          <td className="text-end">Tax</td>
                          <td className="text-end">Markup</td>
                          <td className="text-end">Discount</td>
                          <td className="text-end">Refund Penalty</td>
                          <td className="text-end">Service Charge</td>
                          <td className="text-end">Total</td>
                        </tr>
                      </tbody>
                      <tbody>
                        {refundInvoiceData?.passengersInfo?.map((_, index) => (
                          <tr key={index + 1}>
                            <td>{index + 1}</td>
                            <td>
                              {
                                refundInvoiceData?.passengersInfo[index]
                                  ?.ticketNumber
                              }
                            </td>
                            <td>
                              {
                                refundInvoiceData?.passengersInfo[index]
                                  ?.passengerName
                              }
                            </td>
                            <td>
                              {
                                refundInvoiceData?.passengersInfo[index]
                                  ?.passengerTypeName
                              }
                            </td>
                            <td className="text-end">
                              {refundInvoiceData.passengersInfo[
                                index
                              ].basePurchasePrice?.toLocaleString('en-IN') ?? 0}
                            </td>
                            <td className="text-end">
                              {refundInvoiceData.passengersInfo[
                                index
                              ].taxPurchasePrice?.toLocaleString('en-IN') ?? 0}
                            </td>
                            <td className="text-end">
                              {refundInvoiceData.passengersInfo[
                                index
                              ].markup?.toLocaleString('en-IN') ?? 0}
                            </td>
                            <td className="text-end">
                              {refundInvoiceData.passengersInfo[
                                index
                              ].discount?.toLocaleString('en-IN') ?? 0}
                            </td>
                            <td className="text-end">
                              {refundInvoiceData.passengersInfo[
                                index
                              ].reissuePenalty?.toLocaleString('en-IN') ?? 0}
                            </td>
                            <td className="text-end">
                              {refundInvoiceData.passengersInfo[
                                index
                              ].serviceCharge?.toLocaleString('en-IN') ?? 0}
                            </td>
                            <td className="text-end">
                              {calculatePassengerTotalForRefund(index)}
                            </td>
                          </tr>
                        ))}
                        <tr>
                          <td colSpan={10} style={{ height: '40px' }}></td>
                        </tr>
                        <tr>
                          <td colSpan={8}></td>
                          <td className="fw-bold" colSpan={2}>
                            Sub Total
                          </td>
                          <td className="text-end fw-bold">
                            {refundInvoiceData?.subTotal}
                          </td>
                        </tr>
                        <tr>
                          <td colSpan={8}></td>
                          <td className="fw-bold" colSpan={2}>
                            Convenience Fee(%)
                          </td>
                          <td className="text-end fw-bold">
                            {refundInvoiceData.convenienceFeeRate}
                          </td>
                        </tr>
                        <tr>
                          <td colSpan={8}></td>
                          <td className="fw-bold" colSpan={2}>
                            Grand Total
                          </td>
                          <td className="text-end fw-bold">
                            {refundInvoiceData?.grandTotal}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p>Remarks: {refundInvoiceData?.remarks || 'N/A'}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default InvoicePreview;
