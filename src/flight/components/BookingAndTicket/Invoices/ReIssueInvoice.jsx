import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import CustomLoader from "../../SharedLayouts/CustomLoader";
import { notifyError } from "../../SharedLayouts/Toaster";

const ReIssueInvoice = ({ setModalShow, refetchAllInvoices = console.log }) => {
  const [baseFare, setBaseFare] = useState(0);
  const [tax, setTax] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [serviceCharge, setServiceCharge] = useState(0);
  const [othersCharge, setOthersCharge] = useState(0);
  const [remarks, setRemarks] = useState("");
  const { bookingId } = useParams();

  const {
    data: { data: reIssueInvoice = {} } = {},
    isLoading: isLoadingReIssueInvoice,
  } = useQuery([`/api/AllTicket/GetInvoiceInfoForReissue/${bookingId}`], {
    onError: (err) => {
      notifyError(err?.response?.reIssueInvoice?.message);
    },
  });

  useEffect(() => {
    if (reIssueInvoice?.basePurchasePrice) {
      setBaseFare(reIssueInvoice?.basePurchasePrice);
    }
    if (reIssueInvoice?.taxPurchasePrice) {
      setTax(reIssueInvoice?.taxPurchasePrice);
    }
  }, [reIssueInvoice]);

  const calculateNewWebsitePrice = () => {
    const supplierWebsitePriceRatio =
      reIssueInvoice?.supplierPrice / reIssueInvoice?.websitePrice;
    const newSupplierPrice = baseFare + tax;

    return Math.ceil(newSupplierPrice * supplierWebsitePriceRatio);
  };

  const calculatePriceAdjustment = () => {
    const baseFareAdjustment = reIssueInvoice?.basePurchasePrice - baseFare;
    const taxAdjustment = reIssueInvoice?.taxPurchasePrice - tax;
    const priceAdjustment = baseFareAdjustment + taxAdjustment;

    return priceAdjustment < 1 ? 0 : priceAdjustment;
  };

  const calculateGrandPrice = () => {
    const priceAdjustment = calculatePriceAdjustment();

    return priceAdjustment + penalty + serviceCharge + othersCharge;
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

  return isLoadingReIssueInvoice ? (
    <CustomLoader />
  ) : (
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
              {reIssueInvoice?.basePurchasePrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {reIssueInvoice?.taxPurchasePrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {reIssueInvoice?.supplierPrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {reIssueInvoice?.websitePrice?.toLocaleString("en-IN") ?? 0}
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
              {(baseFare + tax)?.toLocaleString("en-IN")}
            </td>
            <td className="text-center">
              {calculateNewWebsitePrice()?.toLocaleString("en-IN")}
            </td>
            <td></td>
          </tr>
          <tr>
            <td>Price Adjustment For Re-issue</td>
            <td colSpan={5}></td>
            <td className="text-center">
              {calculatePriceAdjustment()?.toLocaleString("en-IN") ?? 0}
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
                placeholder="Provide charge information"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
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
              {calculateGrandPrice()?.toLocaleString("en-IN") ?? 0}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="text-end me-4">
        <button className="btn btn-primary">
          {refundLoading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default ReIssueInvoice;
