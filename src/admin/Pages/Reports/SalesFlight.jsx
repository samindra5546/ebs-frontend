import React from "react";
import { Table } from "react-bootstrap";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TablePagination from "../../Components/Common/TableComponents/TablePagination";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import { useGetAllFilterData } from "../../Components/Common/Filter/useFilterData";
import moment from "moment";
import TableLoaderSkeleton from "../../Components/SharedLayouts/TableLoaderSkeleton";
import { ReportFilter } from "../../Components/Common/Filter/ReportFilter";

const SalesFlight = () => {
  const { fromDate, toDate, page, size } = useUrlPagination();

  const title = "Sales Flght";
  const topicName = "SalesReport"; // used for url name

  // Get All Query

  const { isLoading, mainData } = useGetAllFilterData(
    topicName,
    fromDate,
    toDate,
    page,
    size,
    // getTermNames(),
  );

  const paxLength = mainData?.data?.map(
    (booking) => booking.paxInfoList.length,
  );

  return (
    <div>
      <PageTitle activeMenu="Sales Flight" motherMenu="Reports" />
      <div className="row">
        <div className="col-lg-12">
          <ReportFilter
            title={title}
            topicName={topicName}
            // terms={[termNames.bookingCode]}
          />
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">{title}</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <Table
                responsive
                className="primary-table-bordered table-bordered"
              >
                <thead className="thead-primary text-center">
                  <tr>
                    <th>SL</th>
                    <th>User ID</th>
                    <th style={{ position: "sticky", left: "0" }}>User Name</th>
                    <th>User Mobile</th>
                    <th>Trip Type</th>
                    <th>Route</th>
                    <th>Sector</th>
                    <th>Stop</th>
                    <th>Segment</th>
                    <th colSpan={2}>Journey Date</th>
                    <th colSpan={2}>Return Date</th>
                    <th>Booking Date</th>
                    <th>Issue Date</th>
                    <th>Carrier</th>
                    <th colSpan={5}>Pax Info</th>
                    <th>Ticket Number</th>
                    <th>Ticket Count</th>
                    <th>Supplier PNR</th>
                    <th>Airline PNR</th>
                    <th>Cabin Class</th>
                    <th>Ticket Status</th>
                    <th>Received Amount</th>
                    <th>Payment Channel</th>
                    <th>Payment Gateway</th>
                    <th>Supplier Name</th>
                    <th>Supplier Type</th>
                    <th>Base Fare</th>
                    <th>Tax</th>
                    <th>Base Currency</th>
                    <th>Rate of Exchange</th>
                    <th>Base Fare</th>
                    <th>Tax</th>
                    <th>Gross Fare</th>
                    <th>Supplier Fee</th>
                    <th>Markup/Discount %</th>
                    <th>Markup/Discount Amount</th>
                    <th>Customized Deals</th>
                    <th>Offer Value</th>
                    <th>Supplier Commission %</th>
                    <th>Supplier Commission</th>
                    <th>Net Fare</th>
                    <th colSpan={5}>Ancilliary/Add Ons</th>
                    <th>Total Add On</th>
                    <th>Platform Fees</th>
                    <th>Total Receivalble Amount</th>
                    <th>Is receivable=Received</th>
                    <th>Suppplier Payable Amount</th>
                    <th>Sattlement Charge</th>
                    <th>Gross Revenue</th>
                    <th>Subsidy</th>
                    <th>Net Revenue</th>
                    <th>AIT</th>
                    <th>SSR Message</th>
                  </tr>
                  <tr style={{ whiteSpace: "nowrap", fontWeight: "bold" }}>
                    <td></td>
                    <td></td>
                    <td className="frozen-column"></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td>Date</td>
                    <td>Time</td>
                    <td>Date</td>
                    <td>Time</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td>Name</td>
                    <td>Mobile</td>
                    <td>Email</td>
                    <td>Type</td>
                    <td>Passport</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td>BDT</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td>FC</td>
                    <td>FC</td>
                    <td></td>
                    <td></td>
                    <td>BDT</td>
                    <td>BDT</td>
                    <td>BDT</td>
                    <td></td>
                    <td>% / Flat rate on Gross Fare</td>
                    <td>BDT</td>
                    <td>5% off on gross fare</td>
                    <td>BDT</td>
                    <td>% off on gross fare</td>
                    <td>BDT</td>
                    <td>BDT</td>
                    <td>Insurance</td>
                    <td>Extra Baggage</td>
                    <td>Whellchair</td>
                    <td>Meal</td>
                    <td>Seat Selection</td>
                    <td>BDT</td>
                    <td>=% on (Net Fare)</td>
                    <td>BDT</td>
                    <td>Y/N</td>
                    <td>BDT</td>
                    <td>% of total payable</td>
                    <td>BDT</td>
                    <td>BDT</td>
                    <td>BDT</td>
                    <td>BDT</td>
                    <td>Text</td>
                  </tr>
                </thead>
                {isLoading ? (
                  <TableLoaderSkeleton />
                ) : (
                  <tbody>
                    {mainData?.data.map((booking, i) => (
                      <React.Fragment key={i}>
                        <tr>
                          <td rowSpan={paxLength[i] + 1}>
                            {(page - 1) * size + (i + 1)}
                          </td>
                          <td rowSpan={paxLength[i] + 1}>{booking.userId}</td>
                          <td
                            className="frozen-column"
                            rowSpan={paxLength[i] + 1}
                          >
                            {booking.userName}
                          </td>
                          <td rowSpan={paxLength[i] + 1}>
                            {booking.userMobile}
                          </td>
                          <td rowSpan={paxLength[i] + 1}>{booking.tripType}</td>
                          <td rowSpan={paxLength[i] + 1}>{booking.route}</td>
                          <td rowSpan={paxLength[i] + 1}>{booking.sector}</td>
                          <td rowSpan={paxLength[i] + 1}>{booking.stop}</td>
                          <td rowSpan={paxLength[i] + 1}>{booking.segment}</td>
                          <td rowSpan={paxLength[i] + 1}>
                            {new Date(booking.journeyDate).toLocaleDateString()}
                          </td>
                          <td rowSpan={paxLength[i] + 1}>
                            {booking.journeyDate &&
                              moment(booking.journeyDate).format("hh:mm:ss")}
                          </td>
                          <td rowSpan={paxLength[i] + 1}>
                            {booking.returnDate &&
                              moment(booking.returnDate).format("DD-MM-YYYY")}
                          </td>
                          <td rowSpan={paxLength[i] + 1}>
                            {booking.returnTime}
                          </td>
                          <td rowSpan={paxLength[i] + 1}>
                            {booking.bookingDate &&
                              moment(booking.bookingDate).format("DD-MM-YYYY")}
                          </td>
                          <td rowSpan={paxLength[i] + 1}>
                            {booking.issueDate &&
                              moment(booking.issueDate).format("DD-MM-YYYY")}
                          </td>
                          <td rowSpan={paxLength[i] + 1}>{booking.carrier}</td>
                        </tr>
                        {booking.paxInfoList.map((passenger, index) => (
                          <tr key={index}>
                            {index === 0 ? (
                              <>
                                <td>{passenger.paxName}</td>
                                <td>{passenger.paxMobile}</td>
                                <td>{passenger.paxEmail}</td>
                                <td>{passenger.paxType}</td>
                                <td>{passenger.paxPassport}</td>
                                <td>{passenger.ticketNumber}</td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.ticketCount}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.supplierPNR}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.airLinePNR}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.cabinClass}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.ticketStatus}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.recievedAmount}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.paymentChannel}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.paymentGateway}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.supplierName}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.supplierType}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {"$" + booking.baseFC}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {"$" + booking.taxFC}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.baseCurrency}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.rateOfExchange}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.baseFare}
                                </td>
                                <td rowSpan={paxLength[i]}>{booking.tax}</td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.grossFare}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.supplierFee}
                                </td>
                                <td rowSpan={paxLength[i]} className="fw-bold">
                                  {booking.markupDiscountPercentage}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.markupDiscountAmount}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.customizedDeals}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.offerValue}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.supplierCommissionPercentage}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.supplierCommissionAmount}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.netFare}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.insurance}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.extraBaggage}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.wheelChair}
                                </td>
                                <td rowSpan={paxLength[i]}>{booking.meal}</td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.seatSelection}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.totalAddOn}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.platformFees}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.totalReceivableAmount}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.isReceivableReceived}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.supplierPayableAmount}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.settelmentCharge}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.grossRevenue}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.subsidy}
                                </td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.netRevenue}
                                </td>
                                <td rowSpan={paxLength[i]}>{booking.ait}</td>
                                <td rowSpan={paxLength[i]}>
                                  {booking.ssrMessage}
                                </td>
                              </>
                            ) : (
                              <>
                                <td>{passenger.paxName}</td>
                                <td>{passenger.paxMobile}</td>
                                <td>{passenger.paxEmail}</td>
                                <td>{passenger.paxType}</td>
                                <td>{passenger.paxPassport}</td>
                                <td>{passenger.ticketNumber}</td>
                              </>
                            )}
                          </tr>
                        ))}
                      </React.Fragment>
                    ))}
                  </tbody>
                )}
              </Table>

              <TablePagination
                totalPages={mainData?.totalPages}
                totalRecords={mainData?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesFlight;
