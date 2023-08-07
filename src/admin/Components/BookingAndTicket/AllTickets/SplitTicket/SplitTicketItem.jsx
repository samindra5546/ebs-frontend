import React from "react";
import SplitTicketSingleTable from "./SplitTicketSingleTable";

const SplitTicketItem = ({ ticketData, index }) => {
  return (
    <div className="col-lg-12">
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">New Ticket - {index}</h4>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <h4 className="card-title">Enter Booking ID:</h4>
            <div>
              {" "}
              <input
                type="text"
                className="form-control"
                id="val-code"
                name="val-code"
                placeholder="FTXXXXX"
              />
            </div>
          </div>
        </div>
        <div className="card-body">
          <SplitTicketSingleTable data={ticketData} />
        </div>
      </div>
    </div>
  );
};

export default SplitTicketItem;
