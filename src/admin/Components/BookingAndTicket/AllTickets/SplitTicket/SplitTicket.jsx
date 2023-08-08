import React, { Fragment, useEffect, useReducer, useState } from "react";
import PageTitle from "../../../SharedLayouts/PageTitle";
import OriginalTicketTable from "./OriginalTicketTable";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import SplitTicketItem from "./SplitTicketItem";
import splitTicketHelperLogic from "./splitTicketHelperLogic";
import { useQuery } from "@tanstack/react-query";

const splitTicketData = [
  // {
  //   id: 1,
  //   name: "Primary Traveler",
  //   travelerType: "Adult",
  //   passportNumber: "AB123456",
  //   passportExpiry: "12/12/2023",
  //   primaryTraveler: true,
  // },
  // {
  //   id: 2,
  //   name: "Traveler 2",
  //   travelerType: "Adult",
  //   passportNumber: "AB123456",
  //   passportExpiry: "12/12/2023",
  //   primaryTraveler: false,
  // },
];
const SplitTicket = () => {
  const ticketData = [
    {
      id: 1,
      name: "Primary Traveler",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      primaryTraveler: true,
    },
    {
      id: 2,
      name: "Traveler 2",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      primaryTraveler: false,
    },
    {
      id: 3,
      name: "Traveler 3",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      primaryTraveler: false,
    },
    {
      id: 4,
      name: "Traveler 4",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      primaryTraveler: false,
    },
    {
      id: 5,
      name: "Traveler 5",
      travelerType: "Adult",
      passportNumber: "AB123456",
      passportExpiry: "12/12/2023",
      primaryTraveler: false,
    },
  ];

  const [splitSize, setSplitSize] = useState(0);
  const [orginalTicket, setOrginalTicket] = useState(ticketData);

  const { splitTicketHelperLogic_dispatch, splitTicketHelperLogic_state } =
    splitTicketHelperLogic();

  useEffect(() => {
    splitTicketHelperLogic_dispatch({
      type: "INIT",
      payload: { data: orginalTicket, targetTable: "table_0" },
    });
  }, []);

  console.log(splitTicketHelperLogic_state);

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
    resolver: yupResolver(schema),
  });
  const onSubmit = (data) => {
    // setSplitSize(data.splitSize);
    splitTicketHelperLogic_dispatch({
      type: "SPLIT_SIZE",
      payload: data.splitSize,
    });
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Split Ticket"
        motherMenu="All Tickets"
        pageContent="Supplier"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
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
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Orginal Ticket</h4>
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                <h4 className="card-title">Booking ID:</h4>
                <div>
                  {" "}
                  <input
                    type="text"
                    className="form-control"
                    id="val-code"
                    name="val-code"
                    placeholder="FTXXXXX"
                    disabled
                  />
                </div>
              </div>
            </div>
            <div className="card-body">
              <OriginalTicketTable
                data={splitTicketHelperLogic_state.orginal_ticket}
                setOrginalTicket={setOrginalTicket}
                splitSize={splitTicketHelperLogic_state.split_size}
                dispatch={splitTicketHelperLogic_dispatch}
              />
            </div>
          </div>
        </div>
        {splitTicketHelperLogic_state.split_size > 1
          ? Array(splitTicketHelperLogic_state.split_size - 1)
              .fill(null)
              .map((item, idx) => (
                <SplitTicketItem
                  ticketData={splitTicketHelperLogic_state.split_ticket}
                  key={idx + 1}
                  index={idx + 1}
                />
              ))
          : ""}
        <div className="col-lg-2 mx-auto">
          <button className="btn btn-primary w-100 mx-auto">Save</button>
        </div>
      </div>
    </Fragment>
  );
};

export default SplitTicket;
