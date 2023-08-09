import React from "react";
import { Card } from "react-bootstrap";

const OverviewStatsCard = ({
  title = "Stats",
  totalValue = "",
  statsData = [
    {
      field: "Total",
      value: "27%",
    },
  ],
}) => {
  return (
    <Card className="overview-stats-card">
      <Card.Body>
        <Card.Title className="d-flex justify-content-between align-items-center fw-bold fs-4">
          <span>{title}</span>
          <span> {totalValue}</span>
        </Card.Title>

        {statsData.map(({ field = "", value = "" }) => {
          return (
            <Card.Text className="d-flex justify-content-between align-items-center">
              <p className="text-capitalize">{field}</p>
              <p className="h5">{value}</p>
            </Card.Text>
          );
        })}
      </Card.Body>
    </Card>
  );
};

export default OverviewStatsCard;
