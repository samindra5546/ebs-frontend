import React, { useEffect, useState } from "react";

const ReIssueInvoice = () => {
  const [baseFare, setBaseFare] = useState(0);
  const [tax, setTax] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [serviceCharge, setServiceCharge] = useState(0);
  const [newTicketPrice, setNewTicketPrice] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [reIssueFee, setReIssueFee] = useState(11000);
  const [othersCharge, setOthersCharge] = useState(0);

  useEffect(() => {
    setNewTicketPrice(baseFare + tax);
  }, [baseFare, tax]);

  useEffect(() => {
    setGrandTotal(penalty + serviceCharge + reIssueFee + othersCharge);
  }, [penalty, serviceCharge, reIssueFee, othersCharge]);

  return (
    <div className="table-responsive my-5">
      <table className="table table-information table-borderless">
        <tbody className="title">
          <tr className="text-center">
            <td>Item</td>
            <td>Description</td>
            <td>Base Fare (BDT)</td>
            <td>Tax (BDT)</td>
            <td>Supplier Price (BDT)</td>
            <td>Website Price (BDT)</td>
            <td>Item Cost (BDT)</td>
          </tr>
        </tbody>
        <tbody>
          <tr>
            <td>Previous Ticket Price</td>
            <td className="text-center">Booking ID - FST3323</td>
            <td className="text-center">12000</td>
            <td className="text-center">3000</td>
            <td className="text-center">15000</td>
            <td className="text-center">15500</td>
            <td></td>
          </tr>
          <tr>
            <td>New Ticket Price</td>
            <td></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                value={baseFare}
                onChange={(e) =>
                  setBaseFare(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value)
                  )
                }
              />
            </td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                value={tax}
                onChange={(e) =>
                  setTax(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value)
                  )
                }
              />
            </td>
            <td className="text-center">{newTicketPrice}</td>
            <td className="text-center">26500</td>
            <td></td>
          </tr>
          <tr>
            <td>Price Adjustment For Re-issue</td>
            <td colSpan={5}></td>
            <td className="text-center">11000</td>
          </tr>
          <tr>
            <td>Re-issue Penalty</td>
            <td colSpan={5}></td>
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
            <td colSpan={5}></td>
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
            <td colSpan={4}>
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
            <td colSpan={5}></td>
            <td className="text-center">Grand Total</td>
            <td className="text-center">{grandTotal}</td>
          </tr>
        </tbody>
      </table>
      <div className="text-end me-4">
        <button className="btn btn-primary">Save</button>
      </div>
    </div>
  );
};

export default ReIssueInvoice;
