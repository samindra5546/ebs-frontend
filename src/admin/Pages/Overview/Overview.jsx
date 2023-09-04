import React from "react";
import BusinessOverview from "../../Components/Overview/BusinessOverview";
import SalesConversion from "../../Components/Overview/SalesConversion";
import VerticalInsights from "../../Components/Overview/VerticalInsights";

const Overview = () => {
  return (
    <div id="overview-page">
      <div className="overview-section-card">
        <BusinessOverview />
      </div>
      <div className="overview-section-card">
        <SalesConversion />
      </div>
      <div id="overview-vertical-insights-tabs">
        <VerticalInsights />
      </div>
    </div>
  );
};

export default Overview;
