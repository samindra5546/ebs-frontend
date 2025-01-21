import React from 'react';

const data = [
  {
    id: 1,
    ticketNumber: 'TKT387485365',
    paxName: 'Ahsan',
    paxType: 'Adult',
    markup: 10,
    baseFare: 3000,
    tax: 100,
    discount: 10
  },
  {
    id: 2,
    ticketNumber: 'TKT387485366',
    paxName: 'Ahmed',
    paxType: 'Adult',
    markup: 110,
    baseFare: 4000,
    tax: 100,
    discount: 10
  },
  {
    id: 3,
    ticketNumber: 'TKT387485365',
    paxName: 'Rakib',
    paxType: 'Adult',
    markup: 100,
    baseFare: 6000,
    tax: 120,
    discount: 10
  }
];

const RefundInvoiceV2 = () => {
  return (
    <div>
      <div className="d-flex justify-content-between mt-5 mb-3">
        <h4>Booking Date: 15-10-2025</h4>
        <h4>PNR: 78UU9Z</h4>
        <h4>Airline PNR: 78UU9Z</h4>
      </div>
      <div>
        <div className="table-responsive">
          <table className="table table-information table-borderless">
            <tbody className="title fw-bold">
              <tr>
                <td>Select</td>
                <td>Ticket Number</td>
                <td>Pax Name</td>
                <td>Pax Type</td>
                <td className="text-end">Markup</td>
                <td className="text-end">Base Fare</td>
                <td className="text-end">Tax</td>
                <td className="text-end">Discount Amount</td>
                <td style={{ width: '170px' }}>Refund Penalty</td>
                <td style={{ width: '170px' }}>Service Charge</td>
                <td style={{ width: '150px' }} className="text-end">
                  Total
                </td>
              </tr>
            </tbody>
            <tbody>
              {data.map(
                (
                  {
                    ticketNumber,
                    paxName,
                    paxType,
                    markup,
                    baseFare,
                    tax,
                    discount
                  },
                  i
                ) => (
                  <tr key={i + 1}>
                    <td>
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="exampleCheck1"
                        />
                      </div>
                    </td>
                    <td>{ticketNumber}</td>
                    <td>{paxName}</td>
                    <td>{paxType}</td>
                    <td className="text-end">
                      {markup?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {baseFare?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {tax?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {discount?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control table-input  p-2"
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control table-input  p-2"
                      />
                    </td>
                    <td className="text-end">0</td>
                  </tr>
                )
              )}
              <tr>
                <td colSpan={11} style={{ height: '40px' }}></td>
              </tr>
              <tr>
                <td colSpan={9}></td>
                <td className="fw-bold">Sub Total</td>
                <td className="text-end fw-bold">2070</td>
              </tr>
              <tr>
                <td colSpan={9}></td>
                <td className="fw-bold">Convenience Fee(2%)</td>
                <td className="text-end fw-bold">41.4</td>
              </tr>
              <tr>
                <td colSpan={9}></td>
                <td className="fw-bold">Grand Total</td>
                <td className="text-end fw-bold">3000</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="d-flex gap-3 pt-3">
        <h4>Remarks: </h4>
        <textarea rows={2} type="text" className="form-control table-input" />
      </div>
      <div className="my-4 d-flex justify-content-end">
        <button className="btn btn-primary">Save</button>
      </div>
    </div>
  );
};

export default RefundInvoiceV2;
