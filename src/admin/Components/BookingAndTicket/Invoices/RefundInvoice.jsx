import React, { useState, useEffect } from "react";

const RefundInvoice = () => {
  const [penalty, setPenalty] = useState(0);
  const [serviceCharge, setServiceCharge] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [ticketPrice, setTicketPrice] = useState(15500);
  const [othersCharge, setOthersCharge] = useState(0);

  useEffect(() => {
    setGrandTotal(penalty + serviceCharge + ticketPrice + othersCharge);
  }, [penalty, serviceCharge, ticketPrice, othersCharge]);

  return (
    <div className="table-responsive my-5">
      <table className="table table-information table-borderless">
        <tbody className="title">
          <tr className="text-center">
            <td style={{ width: "10%" }}>Item</td>
            <td>Description</td>
            <td></td>
            <td style={{ width: "10%" }}>Item Cost (BDT)</td>
          </tr>
        </tbody>
        <tbody>
          <tr>
            <td>Original Ticket Price</td>
            <td className="text-center">Booking ID - FST3323</td>
            <td></td>
            <td className="text-center">15500</td>
          </tr>
          <tr>
            <td>Refund Penalty</td>
            <td></td>
            <td></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                value={penalty}
                onChange={(e) =>
                  setPenalty(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value)
                  )
                }
              />
            </td>
          </tr>
          <tr>
            <td>Service Charge</td>
            <td></td>
            <td></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                value={serviceCharge}
                onChange={(e) =>
                  setServiceCharge(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value)
                  )
                }
              />
            </td>
          </tr>
          <tr>
            <td>Others Charge</td>
            <td>
              <input className="form-control rounded-0 h-25" type="text" />
            </td>
            <td></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                value={othersCharge}
                onChange={(e) =>
                  setOthersCharge(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value)
                  )
                }
              />
            </td>
          </tr>
          <tr>
            <td></td>
            <td></td>
            <td className="text-center">Grand Total</td>
            <td className="text-center">{grandTotal}</td>
          </tr>
        </tbody>
      </table>
      <div className="text-end me-3">
        <button className="btn btn-primary">Save</button>
      </div>
    </div>
  );
};

export default RefundInvoice;
