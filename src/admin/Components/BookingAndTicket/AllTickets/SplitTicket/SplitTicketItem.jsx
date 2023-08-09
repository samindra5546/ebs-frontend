import React from "react";
import SplitTicketSingleTable from "./SplitTicketSingleTable";

const SplitTicketItem = ({ ticketData, index, dispatch, state }) => {
  return (
    <div className="col-lg-12">
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            {index === 0 ? "Original" : `New Ticket- ${index}`} Ticket
          </h4>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <h4 className="card-title">
              {index === 0 ? "" : "Enter"} Booking ID:
            </h4>
            <div>
              <input
                type="text"
                className="form-control"
                id="val-code"
                name="val-code"
                placeholder="FTXXXXX"
                disabled={index === 0}
              />
            </div>
          </div>
        </div>
        <div className="card-body">
          <SplitTicketSingleTable
            data={ticketData}
            index={index}
            dispatch={dispatch}
            state={state}
          />
        </div>
      </div>
    </div>
  );
};

export default SplitTicketItem;
