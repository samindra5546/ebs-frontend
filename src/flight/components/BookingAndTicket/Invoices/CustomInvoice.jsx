import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import { notifyError } from "../../SharedLayouts/Toaster";

const CustomInvoice = ({
  bookingId,
  setModalShow,
  refetchAllInvoices = console.log,
}) => {
  const [othersChargeState, setOthersChargeState] = useState();
  const [remarks, setRemarks] = useState("");

  // ensure int is provided | fix nan issue
  const othersCharge = isNaN(othersChargeState) ? 0 : othersChargeState;

  // refundinvoice create mutation
  const { mutate: customInvoiceAddMutate, isLoading: refundLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          flightAPI.post("/api/AllTicket/AddCustomInvoice", payload),
        ),
      {
        onSuccess: () => {
          refetchAllInvoices();
          setModalShow(false);
        },
      },
    );

  const onSubmit = () => {
    if (othersCharge < 0) {
      return notifyError("Charge amount can't be negative");
    }

    if (isNaN(othersChargeState)) {
      return notifyError("Charge amounts must be numerical values");
    }

    customInvoiceAddMutate({
      bookingId: parseInt(bookingId),
      otherCharge: othersCharge,
      remarks: remarks,
    });
  };
  return (
    <div className="table-responsive my-5">
      <table className="table table-information table-borderless">
        <tbody className="title">
          <tr className="text-center">
            <td style={{ width: "10%" }}>Item</td>
            <td></td>
            <td>Description</td>
            <td></td>
            <td></td>
            <td style={{ width: "10%" }}>Item Cost (BDT)</td>
          </tr>
        </tbody>
        <tbody>
          <tr>
            <td>Others Charge</td>
            <td></td>
            <td>
              <input
                className="form-control rounded-0 table-input"
                onChange={(e) => setRemarks(e.target.value)}
                type="text"
                placeholder="Provide charge information"
              />
            </td>
            <td></td>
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

export default CustomInvoice;
