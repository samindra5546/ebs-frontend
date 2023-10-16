import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import CustomLoading from "../../SharedLayouts/CustomLoading";
import { notifyError } from "../../SharedLayouts/Toaster";

const ReIssueInvoice = ({ setModalShow, refetchAllInvoices = console.log }) => {
  const [baseFareState, setBaseFareState] = useState(0);
  const [taxState, setTaxState] = useState(0);
  const [penaltyState, setPenaltyState] = useState();
  const [serviceChargeState, setServiceChargeState] = useState();
  const [othersChargeState, setOthersChargeState] = useState();
  const [websitePrice, setWebsitePrice] = useState(0);
  const [priceAdjustment, setPriceAdjustment] = useState(0);
  const [remarks, setRemarks] = useState("");
  const { bookingId } = useParams();

  // ensure int is provided | fix nan issue
  const baseFare = isNaN(baseFareState) ? 0 : baseFareState;
  const tax = isNaN(taxState) ? 0 : taxState;
  const penalty = isNaN(penaltyState) ? 0 : penaltyState;
  const serviceCharge = isNaN(serviceChargeState) ? 0 : serviceChargeState;
  const othersCharge = isNaN(othersChargeState) ? 0 : othersChargeState;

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
      setBaseFareState(reIssueInvoice?.basePurchasePrice);
    }
    if (reIssueInvoice?.taxPurchasePrice) {
      setTaxState(reIssueInvoice?.taxPurchasePrice);
    }
  }, [reIssueInvoice]);

  useEffect(() => {
    const supplierWebsitePriceRatio =
      reIssueInvoice?.websitePrice / reIssueInvoice?.supplierPrice;
    const newSupplierPrice = baseFare + tax;

    setWebsitePrice(Math.ceil(newSupplierPrice * supplierWebsitePriceRatio));
  }, [reIssueInvoice, baseFare, tax]);

  useEffect(() => {
    const baseFareAdjustment = baseFare - reIssueInvoice?.basePurchasePrice;
    const taxAdjustment = tax - reIssueInvoice?.taxPurchasePrice;
    const priceAdjustment = baseFareAdjustment + taxAdjustment;

    setPriceAdjustment(priceAdjustment < 0 ? 0 : priceAdjustment);
  }, [reIssueInvoice, baseFare, tax]);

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
      return notifyError("Charge amounts can't be negative");
    }

    if (
      isNaN(baseFareState) ||
      isNaN(taxState) ||
      isNaN(serviceChargeState) ||
      isNaN(othersChargeState) ||
      isNaN(penaltyState)
    ) {
      return notifyError("Charge amounts must be numerical values");
    }

    reIssueInvoiceAddMutate({
      bookingId: parseInt(reIssueInvoice?.bookingId),
      newBasePurchasePrice: baseFare,
      newTaxPurchasePrice: tax,
      airlineCharge: penalty,
      serviceCharge: serviceCharge,
      otherCharge: othersCharge,
      remarks: remarks,
    });
  };

  return isLoadingReIssueInvoice ? (
    <CustomLoading fullscreen={false} />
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
            <td className="text-center">
              Booking ID <br /> {reIssueInvoice?.bookingCode}
            </td>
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
                onChange={(e) => setBaseFareState(e.target.value)}
              />
            </td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                value={tax}
                min={0}
                onChange={(e) => setTaxState(e.target.value)}
              />
            </td>
            <td className="text-center">
              {(baseFare + tax)?.toLocaleString("en-IN")}
            </td>
            <td className="text-center">
              {websitePrice?.toLocaleString("en-IN")}
            </td>
            <td></td>
          </tr>
          <tr>
            <td>Price Adjustment For Re-issue</td>
            <td colSpan={5}></td>
            <td className="text-center">
              {priceAdjustment?.toLocaleString("en-IN") ?? 0}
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
                value={penaltyState}
                onChange={(e) =>
                  setPenaltyState(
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
                value={serviceChargeState}
                min={0}
                onChange={(e) =>
                  setServiceChargeState(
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
                value={othersChargeState}
                min={0}
                onChange={(e) =>
                  setOthersChargeState(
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
              {(
                priceAdjustment +
                penalty +
                serviceCharge +
                othersCharge
              )?.toLocaleString("en-IN")}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="text-end me-4">
        <button className="btn btn-primary" onClick={onSubmit}>
          {refundLoading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default ReIssueInvoice;
