import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import CustomLoading from "../../SharedLayouts/CustomLoading";
import { notifyError } from "../../SharedLayouts/Toaster";

const RefundInvoice = ({ setModalShow, refetchAllInvoices = console.log }) => {
  const [grandTotal, setGrandTotal] = useState(0);
  const [ticketPrice, setTicketPrice] = useState(0);
  const [penaltyState, setPenaltyState] = useState();
  const [serviceChargeState, setServiceChargeState] = useState();
  const [othersChargeState, setOthersChargeState] = useState();
  const [remarks, setRemarks] = useState("");
  const { bookingId } = useParams();

  // ensure int is provided | fix nan issue
  const penalty = isNaN(penaltyState) ? 0 : penaltyState;
  const serviceCharge = isNaN(serviceChargeState) ? 0 : serviceChargeState;
  const othersCharge = isNaN(othersChargeState) ? 0 : othersChargeState;

  const {
    data: { data: refundInvoice = {} } = {},
    isLoading: isLoadingRefundInvoice,
  } = useQuery([`/api/AllTicket/GetInvoiceInfoForCancel/${bookingId}`], {
    enabled: !!bookingId,
    onError: (err) => {
      notifyError(err?.response?.data?.message);
    },
  });

  useEffect(() => {
    setTicketPrice(refundInvoice?.totalCustomerReceivable);
  }, [refundInvoice]);

  useEffect(() => {
    setGrandTotal(
      isNaN(ticketPrice - penalty - serviceCharge - othersCharge)
        ? 0
        : ticketPrice - penalty - serviceCharge - othersCharge,
    );
  }, [penalty, serviceCharge, ticketPrice, othersCharge]);

  // refundinvoice create mutation
  const { mutate: refundInvoiceAddMutate, isLoading: refundLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          flightAPI.post("/api/AllTicket/AddCancelledInvoice", payload),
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
      serviceCharge < 0 ||
      othersCharge < 0 ||
      penalty < 0 ||
      grandTotal < 0
    ) {
      return notifyError("Charge amount can't be negative");
    }

    if (
      isNaN(serviceChargeState) ||
      isNaN(othersChargeState) ||
      isNaN(penaltyState)
    ) {
      return notifyError("Charge amounts must be numerical values");
    }

    refundInvoiceAddMutate({
      bookingId: parseInt(refundInvoice?.bookingId),
      airlineCharge: penalty,
      serviceCharge: serviceCharge,
      otherCharge: othersCharge,
      remarks: remarks,
    });
  };

  return isLoadingRefundInvoice ? (
    <CustomLoading fullscreen={false} />
  ) : (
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
            <td className="text-center">
              Booking ID <br /> {refundInvoice?.bookingCode}
            </td>
            <td></td>
            <td className="text-center">
              {refundInvoice?.totalCustomerReceivable?.toLocaleString(
                "en-IN",
              ) ?? 0}
            </td>
          </tr>
          <tr>
            <td>Refund Penalty</td>
            <td></td>
            <td></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                value={penaltyState}
                min={0}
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
            <td></td>
            <td></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                min={0}
                value={serviceChargeState}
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
            <td>
              <input
                className="form-control rounded-0 table-input"
                onChange={(e) => setRemarks(e.target.value)}
                type="text"
                placeholder="Provide charge information"
              />
            </td>
            <td></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                min={0}
                value={othersChargeState}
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
            <td></td>
            <td></td>
            <td className="text-center">Grand Total</td>
            <td className="text-center">
              {grandTotal < 0 ? 0 : grandTotal?.toLocaleString("en-IN") ?? 0}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="text-end me-3">
        <button className="btn btn-primary" onClick={() => onSubmit()}>
          {refundLoading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default RefundInvoice;
