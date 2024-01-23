import moment from 'moment';
import { Table } from 'react-bootstrap';
import AirlineLogo from '../../../../../images/invoice/plane.svg';
import { getPassengerType } from '../../../../helpers/utilities';
import CustomerInfo from '../Components/CustomerInfo';
import HeaderInfo from '../Components/HeaderInfo';
import InvoiceTitleHeader from '../Components/InvoiceTitleHeader';
import PaymentInfo from '../Components/PaymentInfo';

const TicketInvoice = ({ invoiceData = {} }) => {
  const segregateChildType =
    invoiceData?.passengersInfo?.some((pax) => pax.type === 'CHD') &&
    invoiceData?.passengersInfo?.some((pax) => pax.type === 'CNN');

  return (
    <div className="py-3 ticket-invoice-container px-3">
      <HeaderInfo reportName="Invoice" invoiceData={invoiceData} />

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Customer Info" />

      <CustomerInfo invoiceData={invoiceData} />

      {!!invoiceData?.bankApprovalCode && (
        <>
          <InvoiceTitleHeader buttonName="Payment Info" />

          <PaymentInfo invoiceData={invoiceData} />
        </>
      )}

      <div className="ticket-dash-line"></div>

      <InvoiceTitleHeader buttonName="Fare Details" />

      <div className="mt-3 ticket-card-container">
        <div className="row custom-ticket-table">
          <div className="col-4 p-0 pe-2 border-right-dashed top-semicircle-border bottom-semicircle-border">
            <Table borderless>
              <thead>
                <tr>
                  <th>
                    <b>Item:</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    {invoiceData?.cityRouteWithSegments
                      ?.split(',')
                      ?.map((item) => (
                        <p key={item} className="fare-left-text">
                          {item}
                        </p>
                      ))}
                  </td>
                </tr>
              </tbody>
              <thead>
                <tr>
                  <th>
                    <b>Airlines:</b>{' '}
                    <img
                      src={AirlineLogo}
                      alt="Airplane"
                      className="table-cell-icon"
                    />
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <p className="fare-left-text">
                      {invoiceData?.platingCarrierName}
                    </p>
                  </td>
                </tr>
              </tbody>
              <thead>
                <tr>
                  <th>
                    <b>Journey Period:</b>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    {invoiceData?.departureDateWithoutSegment
                      ?.split(',')
                      ?.map((item) => (
                        <p key={item} className="fare-left-text">
                          {moment(item).format('ddd, DD MMM [at] hh:mm A')}
                        </p>
                      ))}
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
          <div className="col-8 p-0 ps-2">
            <Table borderless>
              <thead>
                <tr>
                  <th className="">
                    <b>Type</b>
                  </th>
                  <th className="text-center">
                    <b>Base fare</b>
                  </th>
                  <th className="text-center">
                    <b>Tax</b>
                  </th>
                  <th className="text-center">
                    <b> AIT</b>
                  </th>
                  <th className="text-center">
                    <b>Person</b>
                  </th>
                  <th className="text-end">
                    <b>Total (৳)</b>
                  </th>
                </tr>
              </thead>

              <tbody>
                {invoiceData?.passengersInfo?.map((passenger) => (
                  <tr key={passenger?.id}>
                    <td className="">
                      {getPassengerType(passenger?.type, segregateChildType)}
                    </td>
                    <td className="text-center">
                      {passenger?.baseSellingPrice?.toLocaleString('en-IN') ??
                        0}
                    </td>
                    <td className="text-center">
                      {passenger?.taxSellingPrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-center">
                      {passenger?.ait?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-center">{passenger?.count}</td>
                    <td className="text-center">
                      {passenger?.totalAmount?.toLocaleString('en-IN') ?? 0}
                    </td>
                  </tr>
                ))}
                {/*  */}
                <tr>
                  <td colSpan={3}></td>
                  <td className="table-cell-header left-only" colSpan={2}>
                    <p className="m-0">Sub Total</p>
                  </td>
                  <td className="table-cell-header right-only" colSpan={1}>
                    <p className="m-0 text-center">
                      {invoiceData?.totalGrossSellingPrice?.toLocaleString(
                        'en-IN'
                      ) ?? 0}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td colSpan={3}></td>
                  <td colSpan={2}>
                    <p className="m-0">Travel Insurance</p>
                  </td>
                  <td colSpan={1}>
                    <p className="m-0 text-center">
                      {invoiceData?.totalInsuranceAmount?.toLocaleString(
                        'en-IN'
                      ) ?? 0}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td colSpan={3}></td>
                  <td colSpan={2}>
                    <p className="m-0">Platform Fees</p>
                  </td>
                  <td colSpan={1}>
                    <p className="m-0 text-center">
                      {invoiceData?.totalPlatformFeesAmount?.toLocaleString(
                        'en-IN'
                      ) ?? 0}
                    </p>
                  </td>
                </tr>

                {/* {!!invoiceData?.totalGatewayCharge && (
                  <tr>
                    <td colSpan={3}></td>
                    <td colSpan={2}>
                      <p className="m-0">Gateway Charge</p>
                    </td>
                    <td colSpan={1}>
                      <p className="m-0 text-center">
                        {invoiceData?.totalGatewayCharge?.toLocaleString(
                          'en-IN'
                        ) ?? 0}
                      </p>
                    </td>
                  </tr>
                )} */}

                <tr>
                  <td colSpan={3}></td>
                  <td colSpan={2}>
                    <p className="m-0">Coupon (-)</p>
                  </td>
                  <td colSpan={1}>
                    <p className="m-0 text-center">
                      {invoiceData?.totalCouponAmount?.toLocaleString(
                        'en-IN'
                      ) ?? 0}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td colSpan={3}></td>
                  <td colSpan={2}>
                    <p className="m-0">Discount (-)</p>
                  </td>
                  <td colSpan={1}>
                    <p className="m-0 text-center">
                      {invoiceData?.totalDiscountAmount?.toLocaleString(
                        'en-IN'
                      ) ?? 0}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td colSpan={3}></td>
                  <td colSpan={2}>
                    <p className="m-0">Special Coupon (-)</p>
                  </td>
                  <td colSpan={1}>
                    <p className="m-0 text-center">
                      {invoiceData?.totalSpecialCouponAmount?.toLocaleString(
                        'en-IN'
                      ) ?? 0}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td colSpan={3}></td>
                  <td className="table-cell-header left-only" colSpan={2}>
                    <p className="m-0">Grand Total</p>
                  </td>
                  <td className="table-cell-header right-only" colSpan={1}>
                    <p className="m-0 text-center">
                      {invoiceData?.totalCustomerReceivable?.toLocaleString(
                        'en-IN'
                      ) ?? 0}
                    </p>
                  </td>
                </tr>
              </tbody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketInvoice;
