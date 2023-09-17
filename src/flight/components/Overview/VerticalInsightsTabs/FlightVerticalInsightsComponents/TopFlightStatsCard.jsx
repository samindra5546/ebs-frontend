import React from "react";
import OverviewStatsCardCompact from "../../Shared/OverviewStatsCardCompact";

const TOP_STATS = [
  {
    title: "Total Search",
    titlePropertyKey: "totalSearch",
  },
  {
    title: (
      <span className="d-flex align-items-center justify-content-center gap-2">
        <i className="material-icons">arrow_forward</i>
        Conversion
        <i className="material-icons">arrow_forward</i>
      </span>
    ),
    titlePropertyKey: "bookingConversionRate",
  },
  {
    title: "Total Bookings",
    titlePropertyKey: "totalBooking",
  },
  {
    title: (
      <span className="d-flex align-items-center justify-content-center gap-2">
        <i className="material-icons">arrow_forward</i>
        Conversion
        <i className="material-icons">arrow_forward</i>
      </span>
    ),
    titlePropertyKey: "ticketConversionRate",
  },
  {
    title: "Total Tickets",
    titlePropertyKey: "totalTicket",
  },
];

const TopFlightStatsCard = ({ isLoading, insightData }) => {
  return (
    <div className="top-stats-card-container">
      {TOP_STATS.map(({ title = "", titlePropertyKey = "" }, index) => (
        <div key={index} className="top-stats-card-items">
          <OverviewStatsCardCompact
            isLoading={isLoading}
            title={title}
            totalValue={insightData[titlePropertyKey] || ""}
          />
        </div>
      ))}
    </div>
  );
};

export default TopFlightStatsCard;
