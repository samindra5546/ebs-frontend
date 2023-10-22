import React from "react";
import { Controller } from "react-hook-form";
import SplitTicketFormTable from "./SplitTicketFormTable";

const SplitTicketFormContainer = ({
  ticketIndex,
  control,
  totalTickets,
  setValue,
}) => {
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
              defaultValue={ticketIndex === 0 ? 1 : ""}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <select
                      className={`form-select ${error ? "border-danger" : ""}`}
                      role="button"
                      {...field}
                    >
                      <option value="" hidden>
                        Select an option
                      </option>
                      <option value="1" hidden={ticketIndex !== 0}>
                        No Change
                      </option>
                      <option value="2">Re-Issue</option>
                      <option value="3">Refund</option>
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
                          Select an option
                        </option>
                        <option value="1" hidden={ticketIndex !== 0}>
                          No Change
                        </option>
                        <option value="2">Re-Issue</option>
                        <option value="3">Refund</option>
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
      </div>
    </div>
  );
};

export default SplitTicketFormContainer;
