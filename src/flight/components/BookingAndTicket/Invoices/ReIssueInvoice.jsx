import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import { notifyError } from "../../SharedLayouts/Toaster";

const ReIssueInvoice = ({
  data,
  setModalShow,
  refetchAllInvoices = console.log,
}) => {
  const [baseFare, setBaseFare] = useState(0);
  const [tax, setTax] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [serviceCharge, setServiceCharge] = useState(0);
  const [newTicketPrice, setNewTicketPrice] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [othersCharge, setOthersCharge] = useState(0);
  const [remarks, setRemarks] = useState("");
  const [adjustmentFee, setAdjustmentFee] = useState(0);

  useEffect(() => {
    setNewTicketPrice(baseFare + tax);
  }, [baseFare, tax]);

  useEffect(() => {
    setAdjustmentFee(
      isNaN(newWebsitePrice() - data?.websitePrice)
        ? 0
        : newWebsitePrice() - data?.websitePrice,
    );
  }, [newTicketPrice, data?.websitePrice]);

  useEffect(() => {
    setGrandTotal(
      isNaN(penalty + serviceCharge + adjustmentFee + othersCharge)
        ? 0
        : penalty + serviceCharge + adjustmentFee + othersCharge,
    );
  }, [penalty, serviceCharge, adjustmentFee, othersCharge]);

  const newWebsitePrice = () => {
    return Math.ceil(
      (newTicketPrice * data?.websitePrice) / data?.supplierPrice,
    );
  };

  // refundinvoice create mutation
  const { mutate: reIssueInvoiceAddMutate, isLoading: refundLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          flightAPI.post("/api/AllTicket/AddReissueInvoice", payload),
        ),
      {
        onSuccess: () => {
          refetchAllInvoices();
          setModalShow(false);
        },
      },
    );

  const onSubmit = () => {
    if (
      baseFare < 0 ||
      tax < 0 ||
      serviceCharge < 0 ||
      othersCharge < 0 ||
      penalty < 0
    ) {
      return notifyError("Charge amount can't be negative");
    }
    reIssueInvoiceAddMutate({
      bookingId: parseInt(data?.bookingId),
      newBasePurchasePrice: baseFare,
      newTaxPurchasePrice: tax,
      airlineCharge: penalty,
      serviceCharge: serviceCharge,
      otherCharge: othersCharge,
      remarks: remarks,
    });
  };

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
            <td className="text-center">
              {data?.basePurchasePrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {data?.taxPurchasePrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {data?.supplierPrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {data?.websitePrice?.toLocaleString("en-IN") ?? 0}
            </td>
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
                min={0}
                onChange={(e) =>
                  setBaseFare(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value),
                  )
                }
              />
            </td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                value={tax}
                min={0}
                onChange={(e) =>
                  setTax(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value),
                  )
                }
              />
            </td>
            <td className="text-center">
              {newTicketPrice < 0
                ? 0
                : newTicketPrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {newWebsitePrice() < 0
                ? 0
                : newWebsitePrice()?.toLocaleString("en-IN") ?? 0}
            </td>
            <td></td>
          </tr>
          <tr>
            <td>Price Adjustment For Re-issue</td>
            <td colSpan={5}></td>
            <td className="text-center">
              {adjustmentFee < 0
                ? 0
                : adjustmentFee?.toLocaleString("en-IN") ?? 0}
            </td>
          </tr>
          <tr>
            <td>Re-issue Penalty</td>
            <td colSpan={5}></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                min={0}
                value={penalty}
                onChange={(e) =>
                  setPenalty(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value),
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
                min={0}
                onChange={(e) =>
                  setServiceCharge(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value),
                  )
                }
              />
            </td>
          </tr>
          <tr>
            <td>Others Charge</td>
            <td colSpan={4}>
              <input
                className="form-control rounded-0 table-input"
                type="text"
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Provide charge information"
              />
            </td>
            <td></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                value={othersCharge}
                min={0}
                onChange={(e) =>
                  setOthersCharge(
                    isNaN(parseInt(e.target.value))
                      ? 0
                      : parseInt(e.target.value),
                  )
                }
              />
            </td>
          </tr>
          <tr>
            <td colSpan={5}></td>
            <td className="text-center">Grand Total</td>
            <td className="text-center">
              {grandTotal < 0 ? 0 : grandTotal?.toLocaleString("en-IN") ?? 0}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="text-end me-4">
        <button className="btn btn-primary" onClick={() => onSubmit()}>
          {refundLoading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default ReIssueInvoice;
