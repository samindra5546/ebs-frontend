import React from "react";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import { Table } from "react-bootstrap";
import useUrlPagination from "../../../hooks/useUrlPagination";
import ReactPagination from "../../Components/SharedLayouts/ReactPagination";

const data = [
  {
    id: 1,
    userId: "Mahin",
    userName: "Mahin Haque",
    userMobile: "01771616671",
    tripType: "Round Trip",
    route: "DAC-DXB-JFK, JFK-DXB-DAC",
    sector: "International",
    stop: 2,
    segment: 6,
    journeyDate: "2021-09-01T06:56:59.866Z",
    returnDate: "2021-09-01T06:56:59.866Z",
    bookingDate: "2021-09-01T06:56:59.866Z",
    issueDate: "2021-09-01T06:56:59.866Z",
    carrier: "EK",
    paxInfo: [
      {
        id: 1,
        name: "Maisa Tanzim",
        mobile: "01771616671",
        email: "maisa@gmail.com",
        type: "adult",
        passport: "55G034",
        ticketNumber: "34355453445",
      },
      {
        id: 2,
        name: "Maisa Tanzim",
        mobile: "01771616671",
        email: "maisa@gmail.com",
        type: "child",
        passport: "55G034",
        ticketNumber: "34355453446",
      },
    ],
    ticketCount: 3,
    supplierPNR: "EKLIYA",
    airlinePNR: "airlinepnr",
    cabinClass: "Business, Economic, Business",
    ticketStatus: "Issued",
    receivedAmount: 0,
    paymentChannel: "Visa, Mastercard, Amex, bKash",
    paymentGateway: "Brac, CBL, bKash",
    supplierName: "",
    supplierType: "GDS, LCC, NDC, Aggregator",
    baseFareFc: 1200,
    taxFc: 800,
    baseCurrency: "USD/SGD/INR /CAD",
    rateOfExchange: 107.0,
    baseFareBdt: 162656,
    tax: 19771,
    grossFare: 182427,
    supplierFee: 0,
    markupDiscountPercentage: 7,
    markupDiscountAmount: 11385.92,
    customizedDeals: " 5% for GP star",
    offerValue: 1832,
    supplierCommissionPercentage: 7,
    supplierCommission: 1000,
    netFare: 162908.28,
    insurance: "Insurance",
    extraBaggage: "Extra Baggage",
    wheelChair: "Wheel Chair",
    meal: "2 times",
    seatSelection: "Seat Selection",
    totalAddOn: 0,
    platformFees: 0,
    totalReceivalbleAmount: 162908.28,
    isReceivableReceived: true,
    suppplierPayableAmount: 0,
    sattlementCharge: 1,
    grossRevenue: "",
    subsidy: "",
    netRevenue: "",
    ait: "",
    ssrMessage: "Special Request suppose wheelchair/ VIP treatment",
  },
  {
    id: 2,
    userId: "Mahin",
    userName: "Mahin Haque",
    userMobile: "01771616671",
    tripType: "Round Trip",
    route: "DAC-DXB-JFK, JFK-DXB-DAC",
    sector: "International",
    stop: 2,
    segment: 6,
    journeyDate: "2021-09-01T06:56:59.866Z",
    returnDate: "2021-09-01T06:56:59.866Z",
    bookingDate: "2021-09-01T06:56:59.866Z",
    issueDate: "2021-09-01T06:56:59.866Z",
    carrier: "EK",
    paxInfo: [
      {
        id: 1,
        name: "Maisa Tanzim",
        mobile: "01771616671",
        email: "maisa@gmail.com",
        type: "adult",
        passport: "55G034",
        ticketNumber: "34355453445",
      },
      {
        id: 2,
        name: "Maisa Tanzim",
        mobile: "01771616671",
        email: "maisa@gmail.com",
        type: "child",
        passport: "55G034",
        ticketNumber: "34355453446",
      },
      {
        id: 3,
        name: "Maisa Tanzim",
        mobile: "01771616671",
        email: "maisa@gmail.com",
        type: "infant",
        passport: "55G034",
        ticketNumber: "34355453447",
      },
    ],
    ticketCount: 3,
    supplierPNR: "EKLIYA",
    airlinePNR: "airlinepnr",
    cabinClass: "Business, Economic, Business",
    ticketStatus: "Issued",
    receivedAmount: 0,
    paymentChannel: "Visa, Mastercard, Amex, bKash",
    paymentGateway: "Brac, CBL, bKash",
    supplierName: "",
    supplierType: "GDS, LCC, NDC, Aggregator",
    baseFareFc: 1200,
    taxFc: 800,
    baseCurrency: "USD/SGD/INR /CAD",
    rateOfExchange: 107.0,
    baseFareBdt: 162656,
    tax: 19771,
    grossFare: 182427,
    supplierFee: 0,
    markupDiscountPercentage: 7,
    markupDiscountAmount: 11385.92,
    customizedDeals: " 5% for GP star",
    offerValue: 1832,
    supplierCommissionPercentage: 7,
    supplierCommission: 1000,
    netFare: 162908.28,
    insurance: "Insurance",
    extraBaggage: "Extra Baggage",
    wheelChair: "Wheel Chair",
    meal: "2 times",
    seatSelection: "Seat Selection",
    totalAddOn: 0,
    platformFees: 0,
    totalReceivalbleAmount: 162908.28,
    isReceivableReceived: true,
    suppplierPayableAmount: 0,
    sattlementCharge: 1,
    grossRevenue: "",
    subsidy: "",
    netRevenue: "",
    ait: "",
    ssrMessage: "Special Request suppose wheelchair/ VIP treatment",
  },
];

const SalesFlight = () => {
  const paxLength = data.map((booking) => booking.paxInfo.length);
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();
  return (
    <div>
      <PageTitle activeMenu="Sales Flight" motherMenu="Reports"></PageTitle>
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Sales Flight</h4>
            <TableSearchBar />
          </div>

          <div className="card-body">
            <Table responsive className="primary-table-bordered table-bordered">
              <thead className="thead-primary text-center">
                <tr>
                  <th>SL</th>
                  <th style={{ position: "sticky", left: "0" }}>User ID</th>
                  <th>User Name</th>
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
                  <td className="frozen-column"></td>
                  <td></td>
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
              <tbody>
                {data.map((booking, i) => (
                  <React.Fragment key={i}>
                    <tr>
                      <td rowSpan={paxLength[i] + 1}>{booking.id}</td>
                      <td className="frozen-column" rowSpan={paxLength[i] + 1}>
                        {booking.userId}
                      </td>
                      <td rowSpan={paxLength[i] + 1}>{booking.userName}</td>
                      <td rowSpan={paxLength[i] + 1}>{booking.userMobile}</td>
                      <td rowSpan={paxLength[i] + 1}>{booking.tripType}</td>
                      <td rowSpan={paxLength[i] + 1}>{booking.route}</td>
                      <td rowSpan={paxLength[i] + 1}>{booking.sector}</td>
                      <td rowSpan={paxLength[i] + 1}>{booking.stop}</td>
                      <td rowSpan={paxLength[i] + 1}>{booking.segment}</td>
                      <td rowSpan={paxLength[i] + 1}>
                        {new Date(booking.journeyDate).toLocaleDateString()}
                      </td>
                      <td rowSpan={paxLength[i] + 1}>
                        {new Date(booking.returnDate).toLocaleTimeString()}
                      </td>
                      <td rowSpan={paxLength[i] + 1}>
                        {new Date(booking.bookingDate).toLocaleDateString()}
                      </td>
                      <td rowSpan={paxLength[i] + 1}>
                        {new Date(booking.issueDate).toLocaleDateString()}
                      </td>
                      <td rowSpan={paxLength[i] + 1}>
                        {new Date(booking.issueDate).toLocaleTimeString()}
                      </td>
                      <td rowSpan={paxLength[i] + 1}>
                        {new Date(booking.issueDate).toLocaleTimeString()}
                      </td>
                      <td rowSpan={paxLength[i] + 1}>{booking.carrier}</td>
                    </tr>
                    {booking.paxInfo.map((passenger, index) => (
                      <tr key={index}>
                        {index === 0 ? (
                          <>
                            <td>{passenger.name}</td>
                            <td>{passenger.mobile}</td>
                            <td>{passenger.email}</td>
                            <td>{passenger.type}</td>
                            <td>{passenger.passport}</td>
                            <td>{passenger.ticketNumber}</td>
                            <td rowSpan={paxLength[i]}>
                              {booking.ticketCount}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.supplierPNR}
                            </td>
                            <td rowSpan={paxLength[i]}>{booking.airlinePNR}</td>
                            <td rowSpan={paxLength[i]}>{booking.cabinClass}</td>
                            <td rowSpan={paxLength[i]}>
                              {booking.ticketStatus}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.receivedAmount}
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
                              {"$" + booking.baseFareFc}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {"$" + booking.taxFc}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.baseCurrency}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.rateOfExchange}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.baseFareBdt}
                            </td>
                            <td rowSpan={paxLength[i]}>{booking.tax}</td>
                            <td rowSpan={paxLength[i]}>{booking.grossFare}</td>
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
                            <td rowSpan={paxLength[i]}>{booking.offerValue}</td>
                            <td rowSpan={paxLength[i]}>
                              {booking.supplierCommissionPercentage}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.supplierCommission}
                            </td>
                            <td rowSpan={paxLength[i]}>{booking.netFare}</td>
                            <td rowSpan={paxLength[i]}>{booking.insurance}</td>
                            <td rowSpan={paxLength[i]}>
                              {booking.extraBaggage}
                            </td>
                            <td rowSpan={paxLength[i]}>{booking.wheelChair}</td>
                            <td rowSpan={paxLength[i]}>{booking.meal}</td>
                            <td rowSpan={paxLength[i]}>
                              {booking.seatSelection}
                            </td>
                            <td rowSpan={paxLength[i]}>{booking.totalAddOn}</td>
                            <td rowSpan={paxLength[i]}>
                              {booking.platformFees}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.totalReceivalbleAmount}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.isReceivableReceived}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.suppplierPayableAmount}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.sattlementCharge}
                            </td>
                            <td rowSpan={paxLength[i]}>
                              {booking.grossRevenue}
                            </td>
                            <td rowSpan={paxLength[i]}>{booking.subsidy}</td>
                            <td rowSpan={paxLength[i]}>{booking.netRevenue}</td>
                            <td rowSpan={paxLength[i]}>{booking.ait}</td>
                            <td rowSpan={paxLength[i]}>{booking.ssrMessage}</td>
                          </>
                        ) : (
                          <>
                            <td>{passenger.name}</td>
                            <td>{passenger.mobile}</td>
                            <td>{passenger.email}</td>
                            <td>{passenger.type}</td>
                            <td>{passenger.passport}</td>
                            <td>{passenger.ticketNumber}</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </Table>

            {!!data?.totalPages && (
              <div className="d-flex gap-2 justify-content-between align-items-center">
                <div>
                  <select
                    value={size}
                    name="page"
                    id="page"
                    className="form-select"
                    onChange={(e) => setSize(e.target.value)}
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                <ReactPagination
                  currentPage={page}
                  setCurrentPage={setPage}
                  totalPages={data?.totalPages}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesFlight;
