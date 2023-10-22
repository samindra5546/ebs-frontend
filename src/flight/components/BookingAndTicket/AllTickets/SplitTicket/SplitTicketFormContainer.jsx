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
      <div className="card-header">
        <h4 className="card-title">
          {ticketIndex === 0 ? "Original Ticket" : `New Ticket ${ticketIndex}`}
        </h4>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
            <h4 className="card-title">Supplier PNR:</h4>
            <div>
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
          </div>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
            <h4 className="card-title">Airline PNR:</h4>
            <div>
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
          </div>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
            <h4 className="card-title">Next Action:</h4>
            <div>
              <Controller
                name={`splitTicket.${ticketIndex}.nextAction`}
                control={control}
                defaultValue={ticketIndex === 0 ? 1 : ""}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <>
                      <select
                        className={`form-select ${!!error && "border-danger"}`}
                        data-toggle="tooltip"
                        data-placement="top"
                        title={!!error && error?.message}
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
          </div>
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
