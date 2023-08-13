import React from "react";
import { Card } from "react-bootstrap";

const OverviewStatsCardCompact = ({ title = "Stats", totalValue = "" }) => {
  return (
    <Card className="overview-stats-card">
      <Card.Body>
        <Card.Title className="text-center fw-bold fs-4">{title}</Card.Title>

        <Card.Text className="text-center">
          <span className="h5">{totalValue}</span>
        </Card.Text>
      </Card.Body>
    </Card>
  );
};

export default OverviewStatsCardCompact;
