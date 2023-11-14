import React from "react";
import OverviewStatsCardCompact from "../../Shared/OverviewStatsCardCompact";

const FLIGHT_TRANSACTION_STATS = [
  {
    title: "Total Revenue",
    totalValue: "23,456,568",
  },
  {
    title: "Supplier Payables",
    totalValue: "23,456,568",
  },
  {
    title: "Profit",
    totalValue: "2,456,568",
  },
  {
    title: "Cash Transaction",
    totalValue: "2,456,568",
  },
  {
    title: "Online Transaction",
    totalValue: "12,456,568",
  },
  {
    title: "Settlement Due",
    totalValue: "456,568",
  },
];

const FlightTransactionStatCards = () => {
  return (
    <div id="top-transaction-stats-container">
      {FLIGHT_TRANSACTION_STATS.map((data, index) => (
        <OverviewStatsCardCompact key={index} {...data} />
      ))}
    </div>
  );
};

export default FlightTransactionStatCards;
