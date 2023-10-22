import { useQuery } from "@tanstack/react-query";
import React from "react";
import { Controller, useFormState, useWatch } from "react-hook-form";
import { useParams } from "react-router-dom";
import SplitTicketFormTable from "./SplitTicketFormTable";

const SplitTicketFormContainer = ({
  ticketIndex,
  control,
  totalTickets,
  setValue,
}) => {
  const { bookingId } = useParams();
  const { errors } = useFormState({
    control,
  });

  console.log(errors);

  const nextAction = useWatch({
    name: `splitTicket.${ticketIndex}.nextAction`,
    control,
    exact: true,
    defaultValue: "",
  });

  const ticketErrors =
    errors?.splitTicket?.[ticketIndex]?.passengersInfoSplitETicket ?? {};

  const { data: { data: invoiceDropdown = [] } = {} } = useQuery(
    [
      `/api/AllTicket/GetDropdownForInvoice?BookingId=${bookingId}&NextActionId=${nextAction}`,
    ],
    {
      enabled: nextAction !== "" && nextAction !== 1,
    },
  );

  return (
    <div className="card">
      <div className="card-header d-block">
        <h5 className="card-title mb-2">
          {ticketIndex === 0 ? "Original Ticket" : `New Ticket ${ticketIndex}`}
        </h5>
        <div className="row">
          <div className="col-lg-3 form-group">
            <label className="col-form-label" htmlFor="input-name">
              Supplier PNR:
              <span className="text-danger ps-1">*</span>
            </label>
            <Controller
              name={`splitTicket.${ticketIndex}.supplierPnr`}
              control={control}
              defaultValue={""}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Supplier PNR"
                      {...field}
                    />
                    {!!error?.message && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                );
              }}
            />
          </div>

          <div className="col-lg-3 form-group">
            <label className="col-form-label" htmlFor="input-name">
              Airline PNR:
              <span className="text-danger ps-1">*</span>
            </label>
            <Controller
              name={`splitTicket.${ticketIndex}.airlinePnr`}
              control={control}
              defaultValue={""}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Airline PNR"
                      {...field}
                    />
                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                );
              }}
            />
          </div>

          <div className="col-lg-3 form-group">
            <label className="col-form-label" htmlFor="input-name">
              Next Action:
              <span className="text-danger ps-1">*</span>
            </label>
            <Controller
              name={`splitTicket.${ticketIndex}.nextAction`}
              control={control}
              defaultValue={""}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <select
                      className={`form-select ${error ? "border-danger" : ""}`}
                      role="button"
                      {...field}
                    >
                      <option value="" hidden>
                        -- Select --
                      </option>
                      <option value={1} hidden={ticketIndex !== 0}>
                        No Change
                      </option>
                      <option value={2}>Re-Issue</option>
                      <option value={3}>Refund</option>
                    </select>

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                );
              }}
            />
          </div>

          {ticketIndex !== 0 && (
            <div className="col-lg-3 form-group">
              <label className="col-form-label" htmlFor="input-name">
                Invoice:
                <span className="text-danger ps-1">*</span>
              </label>
              <Controller
                name={`splitTicket.${ticketIndex}.invoiceId`}
                control={control}
                defaultValue={ticketIndex === 0 ? 1 : ""}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <>
                      <select
                        className={`form-select ${
                          error ? "border-danger" : ""
                        }`}
                        {...field}
                      >
                        <option value="" hidden>
                          -- Select --
                        </option>
                        {invoiceDropdown?.map(({ id = 0, name = "" }) => (
                          <option value={id} key={id}>
                            {name}
                          </option>
                        ))}
                      </select>

                      {!!error && (
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                    </>
                  );
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="card-body">
        <SplitTicketFormTable
          control={control}
          setValue={setValue}
          ticketIndex={ticketIndex}
          totalTickets={totalTickets}
        />

        <div>
          {ticketErrors?.length &&
            ticketErrors?.map((err, idx) => {
              return Object.values(err).map((e, i) => {
                return (
                  <span
                    role="alert"
                    key={`${idx}-${i}`}
                    className="d-block text-danger"
                  >
                    * {e?.message}
                  </span>
                );
              });
            })}
          {ticketErrors?.message && (
            <span role="alert" className="d-block text-danger">
              * {ticketErrors?.message}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default SplitTicketFormContainer;
