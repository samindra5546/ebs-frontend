import React from "react";

const TicketDetailsHeader = ({ text }) => {
  return (
    <div className="text-center my-3 passenger-info-header">
      <button className="btn btn-primary rounded-pill">{text}</button>
    </div>
  );
};

export default TicketDetailsHeader;
