import React from "react";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import { Table } from "react-bootstrap";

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
        ticketNumber: "34355453445",
      },
      {
        id: 3,
        name: "Maisa Tanzim",
        mobile: "01771616671",
        email: "maisa@gmail.com",
        type: "infant",
        passport: "55G034",
        ticketNumber: "34355453445",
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
                  <th>User ID</th>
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
                  <th>Ticket Count</th>
                  <th>Supplier PNR</th>
                  <th>Airline PNR</th>
                  <th>Ticket Number</th>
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
                <tr>
                  <td rowSpan={4}>1</td>
                  <td rowSpan={4}>Mahin</td>
                  <td rowSpan={4}>Mahin Haque</td>
                  <td rowSpan={4}>01771616671</td>
                  <td rowSpan={4}>Round Trip</td>
                  <td rowSpan={4}>DXB-CXB-DXB</td>
                  <td rowSpan={4}>International</td>
                  <td rowSpan={4}>2</td>
                  <td rowSpan={4}>6</td>
                  <td rowSpan={4}>2022-02-12</td>
                  <td rowSpan={4}>12:22</td>
                  <td rowSpan={4}>2022-02-12</td>
                  <td rowSpan={4}>2022-02-12</td>
                  <td rowSpan={4}>2022-02-12</td>
                  <td rowSpan={4}>2022-02-12</td>
                  <td rowSpan={4}>EK</td>
                </tr>
                <tr>
                  <td>Maisa Tanzim</td>
                  <td>01771616671</td>
                  <td>maisa@gmail.com</td>
                  <td>adult</td>
                  <td>55G034</td>
                  <td rowSpan={3}>2</td>
                  <td rowSpan={3}>EKLIYA</td>
                  <td rowSpan={3}>Airline PNR</td>
                  <td>34355453445</td>
                  <td rowSpan={3}>Business</td>
                  <td rowSpan={3}>Issued</td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}>Visa</td>
                  <td rowSpan={3}>bKash</td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}>GDS</td>
                  <td rowSpan={3}>$1200</td>
                  <td rowSpan={3}>$800</td>
                  <td rowSpan={3}>USD</td>
                  <td rowSpan={3}>107</td>
                  <td rowSpan={3}>162656</td>
                  <td rowSpan={3}>19771</td>
                  <td rowSpan={3}>182427</td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}>7%</td>
                  <td rowSpan={3} className="fw-bold">
                    11385
                  </td>
                  <td rowSpan={3}>5% for GP Star</td>
                  <td rowSpan={3}>1832</td>
                  <td rowSpan={3}>7%</td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}>162908</td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}>162908</td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}>1%</td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}></td>
                  <td rowSpan={3}>Special</td>
                </tr>
                <tr>
                  <td>Maisa Tanzim</td>
                  <td>01771616671</td>
                  <td>maisa@gmail.com</td>
                  <td>adult</td>
                  <td>55G034</td>
                  <td>34355453445</td>
                </tr>
                <tr>
                  <td>Maisa Tanzim</td>
                  <td>01771616671</td>
                  <td>maisa@gmail.com</td>
                  <td>adult</td>
                  <td>55G034</td>
                  <td>34355453445</td>
                </tr>
              </tbody>
              <tbody>
                {data.map((booking) => (
                  <React.Fragment key={booking.id}>
                    <tr>
                      <td rowSpan={4}>{booking.id}</td>
                      <td rowSpan={4}>{booking.userId}</td>
                      <td rowSpan={4}>{booking.userName}</td>
                      <td rowSpan={4}>{booking.userMobile}</td>
                      <td rowSpan={4}>{booking.tripType}</td>
                      <td rowSpan={4}>{booking.route}</td>
                      <td rowSpan={4}>{booking.sector}</td>
                      <td rowSpan={4}>{booking.stop}</td>
                      <td rowSpan={4}>{booking.segment}</td>
                      <td rowSpan={4}>
                        {new Date(booking.journeyDate).toLocaleDateString()}
                      </td>
                      <td rowSpan={4}>
                        {new Date(booking.returnDate).toLocaleTimeString()}
                      </td>
                      <td rowSpan={4}>
                        {new Date(booking.bookingDate).toLocaleDateString()}
                      </td>
                      <td rowSpan={4}>
                        {new Date(booking.issueDate).toLocaleDateString()}
                      </td>
                      <td rowSpan={4}>
                        {new Date(booking.issueDate).toLocaleTimeString()}
                      </td>
                      <td rowSpan={4}>
                        {new Date(booking.issueDate).toLocaleTimeString()}
                      </td>
                      <td rowSpan={4}>{booking.carrier}</td>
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
                            <td rowSpan={3}>{booking.ticketCount}</td>
                            <td rowSpan={3}>{booking.supplierPNR}</td>
                            <td>{passenger.passport}</td>
                            <td rowSpan={3}>{booking.airlinePNR}</td>
                            <td>{passenger.ticketNumber}</td>
                            <td rowSpan={3}>{booking.cabinClass}</td>
                            <td rowSpan={3}>{booking.ticketStatus}</td>
                            <td rowSpan={3}>{booking.receivedAmount}</td>
                            <td rowSpan={3}>{booking.paymentChannel}</td>
                            <td rowSpan={3}>{booking.paymentGateway}</td>
                            <td rowSpan={3}>{booking.supplierName}</td>
                            <td rowSpan={3}>{booking.supplierType}</td>
                            <td rowSpan={3}>{"$" + booking.baseFareFc}</td>
                            <td rowSpan={3}>{"$" + booking.taxFc}</td>
                            <td rowSpan={3}>{booking.baseCurrency}</td>
                            <td rowSpan={3}>{booking.rateOfExchange}</td>
                            <td rowSpan={3}>{booking.baseFareBdt}</td>
                            <td rowSpan={3}>{booking.tax}</td>
                            <td rowSpan={3}>{booking.grossFare}</td>
                            <td rowSpan={3}>{booking.supplierFee}</td>
                            <td rowSpan={3}>
                              {booking.markupDiscountPercentage}
                            </td>
                            <td rowSpan={3}>{booking.markupDiscountAmount}</td>
                            <td rowSpan={3}>{booking.customizedDeals}</td>
                            <td rowSpan={3}>{booking.offerValue}</td>
                            <td rowSpan={3}>
                              {booking.supplierCommissionPercentage}
                            </td>
                            <td rowSpan={3}>{booking.supplierCommission}</td>
                            <td rowSpan={3}>{booking.netFare}</td>
                            <td rowSpan={3}>{booking.insurance}</td>
                            <td rowSpan={3}>{booking.extraBaggage}</td>
                            <td rowSpan={3}>{booking.wheelChair}</td>
                            <td rowSpan={3}>{booking.meal}</td>
                            <td rowSpan={3}>{booking.seatSelection}</td>
                            <td rowSpan={3}>{booking.totalAddOn}</td>
                            <td rowSpan={3}>{booking.platformFees}</td>
                            <td rowSpan={3}>
                              {booking.totalReceivalbleAmount}
                            </td>
                            <td rowSpan={3}>{booking.isReceivableReceived}</td>
                            <td rowSpan={3}>
                              {booking.suppplierPayableAmount}
                            </td>
                            <td rowSpan={3}>{booking.sattlementCharge}</td>
                            <td rowSpan={3}>{booking.grossRevenue}</td>
                            <td rowSpan={3}>{booking.subsidy}</td>
                            <td rowSpan={3}>{booking.netRevenue}</td>
                            <td rowSpan={3}>{booking.ait}</td>
                            <td rowSpan={3}>{booking.ssrMessage}</td>
                          </>
                        ) : (
                          <>
                            <td>{passenger.name}</td>
                            <td>{passenger.mobile}</td>
                            <td>{passenger.email}</td>
                            <td>{passenger.type}</td>
                            <td>{passenger.passport}</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesFlight;
