import React from "react";
import { Card } from "react-bootstrap";

const OverviewStatsCardCompact = ({
  title = "Stats",
  totalValue = "",
  isLoading = false,
}) => {
  return (
    <Card className="overview-stats-card">
      <Card.Body>
        <Card.Title className="text-center fw-bold fs-4">{title}</Card.Title>

        <Card.Text className="text-center placeholder-glow">
          <span className={`h5 ${isLoading ? "placeholder w-50" : ""}`}>
            {totalValue?.toLocaleString("en-IN")}
          </span>
        </Card.Text>
      </Card.Body>
    </Card>
  );
};

export default OverviewStatsCardCompact;
