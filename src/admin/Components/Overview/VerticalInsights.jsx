import React from "react";
import { Tab, Tabs } from "react-bootstrap";
import FlightVerticalInsights from "./VerticalInsightsTabs/FlightVerticalInsights";

const VerticalInsights = () => {
  return (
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
  );
};

export default VerticalInsights;
