import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const CustomInvoice = ({
  bookingId,
  setModalShow,
  refetchAllInvoices = console.log,
}) => {
  const [othersCharge, setOthersCharge] = useState(0);
  const [remarks, setRemarks] = useState("");

  // refundinvoice create mutation
  const { mutate: customInvoiceAddMutate, isLoading: refundLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.post("/api/AllTicket/AddCustomInvoice", payload),
      {
        onSuccess: (response) => {
          refetchAllInvoices();
          notifySuccess(response.data.message);
          setModalShow(false);
        },
        onError: handleOnErrorValidationMessage,
      },
    );

  const onSubmit = () => {
    if (othersCharge < 0) {
      return notifyError("Charge amount can't be negative");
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
                value={othersCharge}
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
