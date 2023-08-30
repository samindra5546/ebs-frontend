import { yupResolver } from "@hookform/resolvers/yup";
import React, { Fragment, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import PageTitle from "../../../SharedLayouts/PageTitle";
import SplitTicketItem from "./SplitTicketItem";
import splitTicketHelper from "./splitTicketHelper";
import { useMutation, useQuery } from "@tanstack/react-query";
import { data } from "jquery";
import { notifySuccess } from "../../../SharedLayouts/Toaster";
import { handleOnErrorValidationMessage } from "../../../../../helper/validationMessageHandler";
import globalAxiosInstance from "../../../../../helper/axiosInterceptor";
import { useNavigate, useParams } from "react-router-dom";

const SplitTicket = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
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
  // const [bookingId, setBookingId] = useState(0);

  const {
    data: { data: ticketsData = [] } = {},
    isLoading: ticketsDataLoading,
    error: ticketsDataError,
  } = useQuery(
    [
      `/api/AllTicket/GetPassengerInfoForSplitTicket/${bookingId}`,
      bookingId,
      splitTicketSize,
    ],
    {
      cacheTime: 0,
      onSuccess: (data) => {
        // setBookingId(data?.data?.passengersInfoSplitETicket[0]?.bookingId);
        setFormValue(data.data);
        setOrginalTicket(data.data);
        splitTicketdispatch({
          type: "INIT",
          payload: {
            data: {
              isCurrentTicket: true,
              bookingId: data?.data?.passengersInfoSplitETicket[0]?.bookingId,
              coupon: data.data.coupon,
              specialCoupon: data.data.specialCoupon,
              ait: data.data.ait,
              airlinePnr: data.data.airlinePnr,
              supplierPnr: data.data.supplierPnr,
              platformFee: data.data.platformFee,
              passengers: data.data?.passengersInfoSplitETicket,
            },
            table_index: "0",
          },
        });
      },
      onError: (error) => {
        console.log(error);
      },
    }
  );

  //split size  schema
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
  // useForm for splitSize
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

  //split ticket schema
  const splitTicketSchema = yup.object().shape({
    table_data: yup.array().of(
      yup.object({
        nextAction: yup
          .string()
          .oneOf(["1", "2", "3"], "Choose one of the options")
          .required("This action is required"),

        supplierPnr: yup.string().required("Supplier PNR is required"),
        airlinePnr: yup.string().required("Airline PNR is required"),
        // passengers: yup.array().of(
        //   yup.object().shape({
        //     isLeadPax: yup.string().required("Ticket must one Lead Pax"),
        //     phone: yup
        //       .string()
        //       .required("Phone number can not be empty")
        //       .matches(/^\d{11}$/, "Phone number must be 11 digits"),
        //     email: yup.string().notRequired(),
        //   })
        // ),
      })
    ),
  });

  //add mutation

  const { mutate: splitTicektAddMutate, isLoading: splitTicektAddLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.post("/api/AllTicket/AddSplitTicket", payload),
      {
        onSuccess: ({ data }) => {
          notifySuccess(data?.message);
          navigate("/all-tickets");
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  // useForm for split Ticket
  const {
    control: splitTicketControl,
    register: splitTicketRegister,
    handleSubmit: splitTicketHandleSubmit,
    formState: { errors: splitTicketError },
    setValue,
  } = useForm({
    mode: "all",
    resolver: yupResolver(splitTicketSchema),
  });

  // set value into form
  const setFormValue = (data) => {
    setValue(`table_data.${0}.supplierPnr`, data.airlinePnr);
    setValue(`table_data.${0}.airlinePnr`, data.supplierPnr);
    setValue(`table_data.${0}.passengers`, data.passengersInfoSplitETicket);
  };

  const onSubmitSplitTicket = (data) => {
    const newVal = Object.values(ticketsState.table_data).map((item) => {
      return {
        bookingId: bookingId,
        isCurrentTicket: item?.isCurrentTicket ?? false,
        supplierPnr: item?.supplierPnr,
        airlinePnr: item?.airlinePnr,
        nextAction: parseInt(item?.nextAction),
        passengers: item?.passengers,
      };
    });

    if (newVal) {
      splitTicektAddMutate(newVal);
    }
  };

  useEffect(() => {
    splitTicketdispatch({
      type: "INIT",
      payload: {
        data: {
          isCurrentTicket: true,
          bookingId: bookingId,
          coupon: orginalTicket.coupon,
          specialCoupon: orginalTicket.specialCoupon,
          ait: orginalTicket.ait,
          airlinePnr: orginalTicket.airlinePnr,
          supplierPnr: orginalTicket.supplierPnr,
          platformFee: orginalTicket.platformFee,
          passengers: orginalTicket?.passengersInfoSplitETicket,
        },
        table_index: "0",
      },
    });
  }, [splitTicketSize]);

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

        <form onSubmit={splitTicketHandleSubmit(onSubmitSplitTicket)}>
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
                    splitTicketControl={splitTicketControl}
                  />
                ))
            : "No Data Found"}

          <div className="col-lg-2 mx-auto">
            <button
              className="btn btn-primary w-100 mx-auto"
              disabled={splitTicektAddLoading}
            >
              {splitTicektAddLoading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </Fragment>
  );
};

export default SplitTicket;
