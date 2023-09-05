import { useMutation } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import mutationToaster from "../../../../utils/mutationToaster";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const RefundInvoice = ({
  data,
  setModalShow,
  refetchAllInvoices = console.log,
}) => {
  const [penalty, setPenalty] = useState(0);
  const [serviceCharge, setServiceCharge] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [ticketPrice, setTicketPrice] = useState(0);
  const [othersCharge, setOthersCharge] = useState(0);
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    setTicketPrice(data?.totalSellingPrice);
  }, [ticketPrice]);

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
          globalAxiosInstance.post(
            "/api/AllTicket/AddCancelledInvoice",
            payload,
          ),
        ),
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
    if (serviceCharge < 0 || othersCharge < 0 || penalty < 0) {
      return notifyError("Charge amount can't be negative");
    }
    refundInvoiceAddMutate({
      bookingId: parseInt(data?.bookingId),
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
            <td className="text-center">{data?.totalSellingPrice}</td>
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
                min={0}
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
            <td></td>
            <td></td>
            <td>
              <input
                className="form-control text-center table-input"
                type="number"
                min={0}
                value={serviceCharge}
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
          <tr>
            <td></td>
            <td></td>
            <td className="text-center">Grand Total</td>
            <td className="text-center">{grandTotal < 0 ? 0 : grandTotal}</td>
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
