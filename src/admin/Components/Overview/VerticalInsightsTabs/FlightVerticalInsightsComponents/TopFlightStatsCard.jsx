import React from "react";
import OverviewStatsCardCompact from "../../Shared/OverviewStatsCardCompact";

const TOP_STATS = [
  {
    title: "Total Search",
    totalValue: "11,456",
  },
  {
    title: "Conversion",
    totalValue: "11%",
  },
  {
    title: "Total Bookings",
    totalValue: "11,456",
  },
  {
    title: "Conversion",
    totalValue: "5.67%",
  },
  {
    title: "Total Tickets",
    totalValue: "11,456",
  },
];

const TopFlightStatsCard = () => {
  return (
    <div className="top-stats-card-container">
      {TOP_STATS.map((data, index) => (
        <div key={index} className="top-stats-card-items">
          <OverviewStatsCardCompact {...data} />
        </div>
      ))}
    </div>
  );
};

export default TopFlightStatsCard;
