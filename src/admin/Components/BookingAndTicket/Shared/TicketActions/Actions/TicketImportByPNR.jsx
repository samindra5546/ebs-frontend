import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Swal from "sweetalert2";
import * as yup from "yup";
import { handleOnErrorValidationMessage } from "../../../../../../helper/validationMessageHandler";

const TicketImportByPNR = ({ bookingId = "", handleClose = console.log }) => {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: { data: ticketInfo = {} } = {}, isLoading: ticketInfoLoading } =
    useQuery(
      [
        `/api/AllTicket/GetTicketInfoFromSupplierGateway?BookingId=${bookingId}&${searchQuery}`,
      ],
      {
        enabled: !!searchQuery,
        onError: handleOnErrorValidationMessage,
      },
    );

  const { data: { data: suppliers = [] } = {} } = useQuery([
    "/api/Supplier/DropdownForSuppliers",
  ]);

  //branch create validation schema
  let supplierIds = suppliers?.map(({ id = 0 }) => id);
  const ticketInfoQuery_schema = yup
    .object({
      AirlinePNR: yup.string().trim().required(),
      AirlineCode: yup.string().trim().required(),
      SupplierId: yup
        .number()
        .typeError()
        .oneOf(supplierIds ?? []),
    })
    .required();

  const { control, handleSubmit, reset } = useForm({
    mode: "all",
    resolver: yupResolver(ticketInfoQuery_schema),
  });

  const handleSearchSubmit = (data) => {
    const query = Object.entries(data)
      .map(([key, value]) => `${key}=${value}`)
      .join("&");

    setSearchQuery(query);
  };

  const handleMarkReissued = async () => {
    const { isConfirmed } = await Swal.fire({
      title: "Are you sure?",
      text: "Current booking details will be replaced permanently!",
      showCancelButton: true,
      confirmButtonColor: "#9568FF",
      cancelButtonColor: "#d33",
      confirmButtonText: "Confirm",
    });

    console.log(isConfirmed);
  };

  return (
    <div className="ticket-action-container">
      <div className="mb-3">
        <h5>Ticket Import by PNR</h5>
      </div>

      <form onSubmit={handleSubmit(handleSearchSubmit)} className="row">
        <div className="col-md-3">
          <Controller
            control={control}
            name="AirlinePNR"
            defaultValue=""
            render={({ field, fieldState: { error } }) => (
              <div className="form-group row">
                <label
                  className={`col-lg-5 col-form-label ${
                    error ? "text-danger" : ""
                  }`}
                  htmlFor="val-Supplier"
                >
                  Airline PNR
                </label>
                <div className="col-lg-7">
                  <input
                    type="text"
                    className={`form-control  ${error ? "border-danger" : ""}`}
                    id="val-Supplier"
                    name="val-Supplier"
                    {...field}
                  />
                </div>
              </div>
            )}
          />
        </div>
        <div className="col-md-3">
          <Controller
            control={control}
            name="SupplierId"
            defaultValue={""}
            render={({ field, fieldState: { error } }) => (
              <div className="form-group mb-3 row">
                <label
                  className={`col-lg-4 col-form-label ${
                    error ? "text-danger" : ""
                  }`}
                  htmlFor="val-Supplier"
                >
                  Supplier
                </label>
                <div className="col-lg-8">
                  <select
                    className={`form-select  ${error ? "border-danger" : ""}`}
                    id="val-Supplier"
                    name="val-Supplier"
                    {...field}
                  >
                    <option value={""} hidden>
                      Select Supplier
                    </option>
                    {suppliers?.map((supplier) => (
                      <option key={supplier?.id} value={supplier?.id}>
                        {supplier?.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          />
        </div>
        <div className="col-md-3">
          <Controller
            control={control}
            name="AirlineCode"
            defaultValue=""
            render={({ field, fieldState: { error } }) => (
              <div className="form-group row">
                <label
                  className={`col-lg-3 col-form-label ${
                    error ? "text-danger" : ""
                  }`}
                  htmlFor="val-Airline"
                >
                  Airline
                </label>
                <div className="col-lg-9">
                  <input
                    type="text"
                    className={`form-control  ${error ? "border-danger" : ""}`}
                    id="val-Airline"
                    name="val-Airline"
                    {...field}
                  />
                </div>
              </div>
            )}
          />
        </div>
        <div className="col-md-3">
          <div className="d-flex gap-2 justify-content-end">
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={!!searchQuery && ticketInfoLoading}
            >
              {!!searchQuery && ticketInfoLoading ? "Searching" : "Search"}
            </button>
            <button
              type="button"
              className="btn btn-warning"
              onClick={() => {
                reset();
                setSearchQuery("");
              }}
            >
              Clear
            </button>
          </div>
        </div>
      </form>

      <div
        className={`ticket-details-container ${
          !!ticketInfo?.bookingId && "visible"
        }`}
      >
        <hr />

        <div className="ticket-invoice-container">
          <div className="row">
            <div className="col-md-2">
              <p className="text-accent fw-bold">Booking Details</p>
            </div>
            <div className="col-md-10">
              <table className="custom-ticket-table table table-sm table-borderless">
                <thead>
                  <tr>
                    <th className="">
                      <b>Booking ID</b>
                    </th>
                    <th className="text-center">
                      <b>Supplier PNR</b>
                    </th>
                    <th className="text-center">
                      <b>Airline PNR</b>
                    </th>
                    <th className="text-center">
                      <b>Journey Type</b>
                    </th>
                    <th className="text-center">
                      <b>Ticket Status</b>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-bottom">
                    <td>{ticketInfo?.bookingId}</td>
                    <td className="text-center">{ticketInfo?.supplierPNR}</td>
                    <td className="text-center">{ticketInfo?.airlinePNR}</td>
                    <td className="text-center">{ticketInfo?.tripType}</td>
                    <td className="text-center">{ticketInfo?.ticketStatus}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="custom-horizontal-line"></div>
        </div>

        <div className="ticket-invoice-container">
          <div className="row">
            <div className="col-md-2">
              <p className="text-accent fw-bold">Passenger Details</p>
            </div>
            <div className="col-md-10">
              <table className="custom-ticket-table table table-sm table-borderless">
                <thead>
                  <tr>
                    <th className="">
                      <b>Name</b>
                    </th>
                    <th className="text-center">
                      <b>Type</b>
                    </th>
                    <th className="text-center">
                      <b>Contact Number</b>
                    </th>
                    <th className="text-center">
                      <b>Email</b>
                    </th>
                    <th className="text-center">
                      <b>E-Ticket Number</b>
                    </th>
                    <th className="text-center">
                      <b>Ticket Issue Date</b>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ticketInfo?.passengerDetails?.map((passenger) => (
                    <tr
                      className="border-bottom"
                      key={passenger?.bookingPassengerId}
                    >
                      <td>{passenger?.name}</td>
                      <td className="text-center">{passenger?.type}</td>
                      <td className="text-center">{passenger?.phone}</td>
                      <td className="text-center">{passenger?.email}</td>
                      <td className="text-center">
                        {passenger?.eTicketNumber}
                      </td>
                      <td className="text-center">
                        {passenger?.ticketIssueDate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="custom-horizontal-line"></div>
        </div>

        <div className="ticket-invoice-container">
          <div className="row">
            <div className="col-md-2">
              <p className="text-accent fw-bold">Flight Details</p>
            </div>
            <div className="col-md-10">
              <table className="custom-ticket-table table table-borderless table-information table-fit">
                <tbody className="">
                  <tr className="title">
                    <th>Departure</th>
                    <th>Arrival</th>
                    <th>Flight Number</th>
                    <th>Duration</th>
                    <th>Baggage</th>
                  </tr>
                  {ticketInfo?.flightDetails?.map((flight, idx) => {
                    return (
                      <tr className="data" key={idx}>
                        <td>
                          {flight?.originAirportCode} ({flight?.originCity},
                          {flight?.originCountry}) <br />{" "}
                          {flight?.originAirportName} <br />
                          {moment(flight?.depatureDate).format(
                            "DD MMM YYYY hh:mm a",
                          )}
                        </td>
                        <td>
                          {flight?.destinationAirportCode} (
                          {flight?.destinationCity},{flight?.destinationCountry}
                          ) <br /> {flight?.destinationAirportName} <br />
                          {moment(flight?.arivalDate).format(
                            "DD MMM YYYY hh:mm a",
                          )}
                        </td>
                        <td>
                          {flight?.flightNumber} <br />
                          {flight?.cabinClassName} <br />
                          {flight?.airlineModel}
                        </td>
                        <td>
                          {moment.duration(flight?.travelTime).hours()} hours{" "}
                          {moment.duration(flight?.travelTime).minutes()}{" "}
                          minutes
                        </td>
                        <td>
                          {!!flight?.adultBaggageAmount && (
                            <span>
                              <b>Adult: </b>
                              {`${flight?.adultBaggageAmount} ${flight?.adultBaggageUnit}`}
                            </span>
                          )}
                          {!!flight?.childBaggageAmount && (
                            <span>
                              <br />
                              <b>Child: </b>
                              {`${flight?.childBaggageAmount} ${flight?.childBaggageUnit}`}
                            </span>
                          )}
                          {!!flight?.infantBaggageAmount && (
                            <span>
                              <br />
                              <b>Infant: </b>
                              {`${flight?.infantBaggageAmount} ${flight?.infantBaggageUnit}`}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 justify-content-center mt-4">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleMarkReissued}
          >
            Save
          </button>
          <button type="button" className="btn btn-info" onClick={handleClose}>
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketImportByPNR;
