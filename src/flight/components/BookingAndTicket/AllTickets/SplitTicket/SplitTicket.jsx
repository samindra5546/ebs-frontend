import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import * as yup from "yup";
import CustomLoading from "../../../SharedLayouts/CustomLoading";
import PageTitle from "../../../SharedLayouts/PageTitle";
import SplitTicketFormContainer from "./SplitTicketFormContainer";
import SplitTicketNumberForm from "./SplitTicketNumberForm";

const SplitTicket = () => {
  const [totalTickets, setTotalTickets] = useState(1);
  const { bookingId } = useParams();

  const { isLoading: ticketsDataLoading, data: { data: ticketInfo } = {} } =
    useQuery(
      [`/api/AllTicket/GetPassengerInfoForSplitTicket/${bookingId}`, bookingId],
      {
        cacheTime: 0,
        retry: false,
        onSuccess: ({ data }) => {
          data["nextAction"] = 1;
          setValue("splitTicket[0]", data);
        },
        onError: (error) => {
          console.log(error);
        },
      },
    );

  const splitTicketValidationSchema = yup.object().shape({
    splitTicket: yup.array().of(
      yup.object().shape({
        supplierPnr: yup.string().required("Supplier PNR is required"),
        airlinePnr: yup.string().required("Airline PNR is required"),
        nextAction: yup
          .number()
          .transform((p, o) => (o === "" ? null : p))
          .typeError("Next action must be a number")
          .required("Next action is required"),
        invoiceId: yup
          .number()
          .transform((p, o) => (o === "" ? null : p))
          .typeError("Invoice ID must be a number")
          .when("nextAction", (value, schema) =>
            value[0] === 1
              ? schema.notRequired()
              : schema.required("Invoice ID is required"),
          ),
        passengersInfoSplitETicket: yup
          .array()
          .of(
            yup.object().shape({
              isLeadPax: yup.boolean().required("Is Lead Pax is required"),
              email: yup
                .string()
                .when("isLeadPax", (value, schema) =>
                  value[0] === true
                    ? schema
                        .required("Email is required for lead passenger")
                        .email("Invalid email format")
                    : schema.notRequired(),
                ),
              phone: yup
                .string()
                .when("isLeadPax", (value, schema) =>
                  value[0] === true
                    ? schema.required(
                        "Phone number is required for lead passenger",
                      )
                    : schema.notRequired(),
                ),
            }),
          )
          .test(
            "atLeastOneLeadPax",
            "At least one lead passenger is required",
            (value, context) => {
              if (
                context.parent.nextAction === 1 ||
                context.parent.nextAction === 2
              ) {
                return value.some((v) => v.isLeadPax);
              }
              return true;
            },
          ),
      }),
    ),
  });

  const { control, handleSubmit, setValue } = useForm({
    mode: "all",
    resolver: yupResolver(splitTicketValidationSchema),
  });

  return (
    <div>
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Action Center"
        subMenus={["Invoice Registry", "Split Ticket"]}
        isBack={true}
      />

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
