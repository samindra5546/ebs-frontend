import { yupResolver } from "@hookform/resolvers/yup";
import React, { Fragment, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import PageTitle from "../../../SharedLayouts/PageTitle";
import SplitTicketItem from "./SplitTicketItem";
import splitTicketHelper from "./splitTicketHelper";
import { useQuery } from "@tanstack/react-query";

const SplitTicket = () => {
  const ticketData = [
    {
      id: 1,
      name: "Primary Traveler",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      contactNumber: "0123456789",
      email: "test@email.com",
      baseFare: "10000",
      tax: "1000",
      addOns: "200",
      totalFare: "11000",
      primaryTraveler: true,
    },
    {
      id: 2,
      name: "Traveler 2",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      contactNumber: "",
      email: "",
      baseFare: "10000",
      tax: "1000",
      addOns: "200",
      totalFare: "11000",
      primaryTraveler: false,
    },
    {
      id: 3,
      name: "Traveler 3",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      contactNumber: "0123456789",
      email: "",
      baseFare: "10000",
      tax: "1000",
      addOns: "200",
      totalFare: "11000",
      primaryTraveler: false,
    },
    {
      id: 4,
      name: "Traveler 4",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      contactNumber: "",
      email: "test@email.com",
      baseFare: "10000",
      tax: "1000",
      addOns: "200",
      totalFare: "11000",
      primaryTraveler: false,
    },
    {
      id: 5,
      name: "Traveler 5",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      contactNumber: "0123456789",
      email: "test@email.com",
      baseFare: "10000",
      tax: "1000",
      addOns: "200",
      totalFare: "11000",
      primaryTraveler: false,
    },
  ];

  const [splitTicketSize, setSplitTicketSize] = useState(0);
  const { ticketsState, splitTicketdispatch } = splitTicketHelper();
  const [orginalTicket, setOrginalTicket] = useState({});

  const {
    data: { data: ticketsData = [] } = {},
    isLoading: ticketsDataLoading,
    error: ticketsDataError,
  } = useQuery([`/api/AllTicket/GetPassengerInfoForSplitTicket/7`], {
    onSuccess: (data) => {
      // setOrginalTicket(data?.passengersInfoSplitETicket);
      setOrginalTicket(data.data);
    },
    onError: (error) => {
      console.log(error);
    },
  });

  console.log(ticketsState);

  //split ticket schema
  const schema = yup
    .object({
      splitSize: yup
        .number()
        .typeError("Split size must be a number")
        .test(
          "maxDigit",
          "Maximum digit 1",
          (val) => val.toString().length === 1
        )
        .test("minDigit", "Minimum number of tickets is 2", (val) => val > 1)
        .required("Split size is required"),
    })
    .required();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(schema),
  });
  const onSubmit = (data) => {
    setSplitTicketSize(data.splitSize);
    splitTicketdispatch({
      type: "SET_SPLIT_SIZE",
      // payload: data.splitSize,
      payload: {
        splitSize: data.splitSize,
      },
    });
    setSplitTicketSize(data.splitSize);
  };

  useEffect(() => {
    splitTicketdispatch({
      type: "INIT",
      payload: {
        data: {
          isCurrentTicket: true,
          coupon: orginalTicket.coupon,
          specialCoupon: orginalTicket.specialCoupon,
          ait: orginalTicket.ait,
          platformFee: orginalTicket.platformFee,
          passengers: orginalTicket?.passengersInfoSplitETicket,
        },
        table_index: "0",
      },
    });
  }, [splitTicketSize, orginalTicket]);

  return (
    <Fragment>
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Bookings And Tickets"
        subMenus={["Invoice Registry", "Split Ticket"]}
        isBack={true}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header gap-3">
              <h4 className="card-title">Split Ticket</h4>
            </div>
            <div className="card-body">
              {/* split input */}
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="form-group row flex-wrap gap-3">
                  <label
                    className="col-lg-2 col-form-label"
                    htmlFor="val-splitSize"
                  >
                    Split into:
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-4">
                    <input
                      type="number"
                      className="form-control"
                      id="val-splitSize"
                      name="val-splitSize"
                      placeholder="Number of tickets"
                      {...register("splitSize")}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.splitSize?.message}
                      </p>
                    )}
                  </div>
                  <div className="col-lg-2">
                    <button
                      type="submit"
                      className="btn btn-primary "
                      disabled={errors.splitSize}
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {ticketsState.split_size >= 1
          ? Array(ticketsState.split_size)
              .fill(null)
              .map((item, idx) => (
                <SplitTicketItem
                  key={idx + 1}
                  table_index={idx}
                  state={ticketsState}
                  dispatch={splitTicketdispatch}
                  dataLoading={ticketsDataLoading}
                />
              ))
          : "No Data Found"}

        <div className="col-lg-2 mx-auto">
          <button className="btn btn-primary w-100 mx-auto">Save</button>
        </div>
      </div>
    </Fragment>
  );
};

export default SplitTicket;
