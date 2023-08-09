import React from "react";
import BusinessOverview from "../../Components/Overview/BusinessOverview";
import SalesConversion from "../../Components/Overview/SalesConversion";

const Overview = () => {
  return (
    <div id="overview-page">
      <div className="overview-section-card">
        <BusinessOverview />
      </div>
      <div className="overview-section-card">
        <SalesConversion />
      </div>
    </div>
  );
};

export default Overview;
