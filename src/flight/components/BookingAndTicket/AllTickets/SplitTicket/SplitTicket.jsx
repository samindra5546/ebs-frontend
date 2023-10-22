import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import CustomLoading from "../../../SharedLayouts/CustomLoading";
import SplitTicketFormContainer from "./SplitTicketFormContainer";
import SplitTicketNumberForm from "./SplitTicketNumberForm";

const SplitTicket = () => {
  const [totalTickets, setTotalTickets] = useState(2);
  const { bookingId } = useParams();
  const { control, handleSubmit, setValue } = useForm();

  const { isLoading: ticketsDataLoading, data: { data: ticketInfo } = {} } =
    useQuery(
      [`/api/AllTicket/GetPassengerInfoForSplitTicket/${bookingId}`, bookingId],
      {
        cacheTime: 0,
        retry: false,
        onSuccess: ({ data }) => {
          setValue("splitTicket[0]", data);
        },
        onError: (error) => {
          console.log(error);
        },
      },
    );

  return (
    <div>
      <SplitTicketNumberForm
        totalTickets={totalTickets}
        setNumberOfTickets={setTotalTickets}
        disabled={ticketInfo?.passengersInfoSplitETicket?.length <= 1}
      />

      <div>
        {ticketsDataLoading ? (
          <CustomLoading fullscreen={false} />
        ) : (
          <form onSubmit={handleSubmit(console.log)}>
            {new Array(totalTickets).fill(null).map((_, idx) => (
              <SplitTicketFormContainer
                key={idx + 1}
                ticketIndex={idx}
                totalTickets={totalTickets}
                control={control}
                setValue={setValue}
              />
            ))}

            <div className="col-lg-3 mx-auto">
              <button
                className="btn btn-primary w-100 mx-auto"
                disabled={ticketInfo?.passengersInfoSplitETicket?.length <= 1}
              >
                {/* {splitTicektAddLoading ? "Saving..." : "Save"} */}
                Save
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SplitTicket;
