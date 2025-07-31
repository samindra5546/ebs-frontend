import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { getPassengerType } from '../../../../../helpers/utilities';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const BusinessETicketModal = ({
  open = false,
  handleClose = console.log,
  isLoading = false,
  ticket = {}
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedInvoiceTypeId, setSelectedInvoiceTypeId] = useState(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);

  const segregateChildType =
    ticket?.eTicketHistoryFareDetails?.some((pax) => pax.type === 'CHD') &&
    ticket?.eTicketHistoryFareDetails?.some((pax) => pax.type === 'CNN');

  const totalAdjustmentAmountsLength = ticket?.totalAdjustmentAmounts?.length;

  const totalAdjustmentAmounts = ticket?.totalAdjustmentAmounts?.sort(
    (a, b) => a?.id - b?.id
  );

  const linkStyle = {
    textDecoration: 'underline',
    textUnderlineOffset: '2px'
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="edit-eticker-preview-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title id="edit-eticker-preview-modal" className="d-flex gap-3">
          Fare Details
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="m-0 p-0 passenger-info-edit">
        {isLoading ? (
          <CustomLoading />
        ) : (
          <div className='py-2 px-3'>
          <div className=" table-responsive">
            <table className="table table-borderless table-information">
              <tbody>
                <tr className="title">
                  <th>SL</th>
                  <th>Type</th>
                  <th>Person</th>
                  <th className="text-end">Base Fare</th>
                  <th className="text-end">Min. Base Fare</th>
                  <th className="text-end">Tax</th>
                  <th className="text-end">Min. Tax</th>
                  <th className="text-end">AIT &nbsp;</th>
                  <th className="text-end" colSpan={2}>
                    Total
                  </th>
                </tr>
                
                {ticket?.eTicketHistoryFareDetails?.map((fare, index) => {
                  return (
                    <tr className="" key={index + 1}>
                      <td>{index + 1}</td>
                      <td>
                        {getPassengerType(fare?.type, segregateChildType)}
                      </td>
                      <td>{fare?.count}</td>
                      <td className="text-end">
                        {fare?.baseSellingPrice?.toLocaleString('en-IN') ?? 0}
                      </td>
                      <td className="text-end">
                        {fare?.baseSellingPrice?.toLocaleString('en-IN') ?? 0}
                      </td>
                      <td className="text-end">
                        {fare?.baseSellingPrice?.toLocaleString('en-IN') ?? 0}
                      </td>
                      <td className="text-end">
                        {fare?.taxSellingPrice?.toLocaleString('en-IN') ?? 0}
                      </td>
                      <td className="text-end">
                        {fare?.ait?.toLocaleString('en-IN') ?? 0} &nbsp;
                      </td>
                      <td className="text-end" colSpan={2}>
                        {fare?.totalAmount?.toLocaleString('en-IN') ?? 0}
                      </td>
                    </tr>
                  );
                })}
dd

                <tr className="">
                  <td colSpan={7}></td>
                  <td className="title">Air Fare</td>
                  <td className="title text-end">
                    {ticket?.totalGrossSellingPrice?.toLocaleString('en-IN') ??
                      0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Discount (-)</td>
                  <td className="text-end">
                    {ticket?.totalDiscountAmount?.toLocaleString('en-IN') ?? 0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Coupon Discount (-)</td>
                  <td className="text-end">
                    {ticket?.totalCouponAmount?.toLocaleString('en-IN') ?? 0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Special Coupon (-)</td>
                  <td className="text-end">
                    {ticket?.totalSpecialCouponAmount?.toLocaleString(
                      'en-IN'
                    ) ?? 0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Perks Discount (-)</td>
                  <td className="text-end">
                    {ticket?.totalPerkCouponAmount?.toLocaleString('en-IN') ??
                      0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Travel Insurance</td>
                  <td className="text-end">
                    {ticket?.totalInsuranceAmount?.toLocaleString('en-IN') ?? 0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Smart Delay</td>
                  <td className="text-end">
                    {ticket?.totalFlightDelayAmount?.toLocaleString('en-IN') ??
                      0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Travel eSIM</td>
                  <td className="text-end">
                    {ticket?.totalEsimAmount?.toLocaleString('en-IN') ?? 0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Flight Alerts</td>
                  <td className="text-end">
                    {ticket?.totalFlightNotifyAmount?.toLocaleString('en-IN') ??
                      0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Weather Updates</td>
                  <td className="text-end">
                    {ticket?.totalWeatherUpdateAmount?.toLocaleString(
                      'en-IN'
                    ) ?? 0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>
                    EMI
                    {!!ticket?.emiCustomerChargeRate &&
                      ` (${ticket?.emiCustomerChargeRate}% for ${ticket?.emiMonth} Month)`}
                  </td>
                  <td className="text-end">
                    {ticket?.totalEMIFeesAmount?.toLocaleString('en-IN') ?? 0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td>Convenience Fees</td>
                  <td className="text-end">
                    {ticket?.totalPlatformFeesAmount?.toLocaleString('en-IN') ??
                      0}
                  </td>
                </tr>
                <tr className="">
                  <td colSpan={7}></td>
                  <td className="title">Grand Total</td>
                  <td className="title text-end">
                    {ticket?.totalCustomerReceivable?.toLocaleString('en-IN') ??
                      0}
                  </td>
                </tr>

                {totalAdjustmentAmountsLength > 0 &&
                  totalAdjustmentAmounts?.map((totalAdjustment, index) => (
                    <tr key={index}>
                      <td colSpan={7}></td>
                      <td>
                        <button
                          className="bg-transparent py-1"
                          onClick={() => {
                            setSelectedInvoiceId(totalAdjustment?.id);
                            setSelectedInvoiceTypeId(
                              totalAdjustment?.invoiceTypeId
                            );
                            setIsOpen(true);
                          }}>
                          {totalAdjustment?.invoiceType}{' '}
                          <span className="" style={linkStyle}>
                            {' '}
                            ({totalAdjustment?.invoiceNumber})dd
                          </span>
                        </button>
                      </td>
                      <td className="text-end">
                        {totalAdjustment?.totalAmount?.toLocaleString(
                          'en-IN'
                        ) ?? 0}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default BusinessETicketModal;
