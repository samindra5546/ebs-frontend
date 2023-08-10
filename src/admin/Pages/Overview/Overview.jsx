import React from "react";
import { Tab, Tabs } from "react-bootstrap";
import BusinessOverview from "../../Components/Overview/BusinessOverview";
import FlightVerticalInsights from "../../Components/Overview/FlightVerticalInsights";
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
      <div id="overview-vertical-insights-tabs">
        <Tabs defaultActiveKey="flight">
          <Tab eventKey="flight" title="Flight">
            <div className="overview-section-card">
              <FlightVerticalInsights />
            </div>
          </Tab>
          <Tab eventKey="hotels" title="Hotels" disabled>
            <div className="overview-section-card"></div>
          </Tab>
          <Tab eventKey="tours" title="Tours" disabled>
            <div className="overview-section-card"></div>
          </Tab>
          <Tab eventKey="visa" title="Visa" disabled>
            <div className="overview-section-card"></div>
          </Tab>
          <Tab eventKey="others" title="Others" disabled>
            <div className="overview-section-card"></div>
          </Tab>
        </Tabs>
      </div>
    </div>
  );
};

export default Overview;
