import React from "react";
import ReactApexChart from "react-apexcharts";
import { Button, ButtonGroup, Card } from "react-bootstrap";
import OverviewHeaderWithRange from "../Shared/OverviewHeaderWithRange";
import OverviewStatsCardCompact from "../Shared/OverviewStatsCardCompact";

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

const CHART_OPTIONS = {
  chart: {
    type: "donut",
  },
  responsive: [
    {
      breakpoint: 480,
      options: {
        chart: {
          width: 100,
        },
        legend: {
          position: "bottom",
        },
      },
    },
    {
      breakpoint: 768,
      options: {
        chart: {
          width: 200,
        },
        legend: {
          position: "right",
        },
      },
    },
    {
      breakpoint: 992,
      options: {
        chart: {
          width: 300,
        },
        legend: {
          position: "right",
        },
      },
    },
    {
      breakpoint: 1200,
      options: {
        chart: {
          width: 400,
        },
        legend: {
          position: "right",
        },
      },
    },
    {
      breakpoint: 9999,
      options: {
        chart: {
          width: 600,
        },
        legend: {
          position: "right",
        },
      },
    },
  ],

  dataLabels: {
    enabled: false,
  },
  plotOptions: {
    pie: {
      expandOnClick: false,
      donut: {
        size: "60%",
      },
    },
  },
};

const FlightVerticalInsights = () => {
  return (
    <div id="flight-insights">
      <OverviewHeaderWithRange
        title="Vertical Insights"
        headerTitleClass="h4"
      />

      <div className="top-stats-card-container">
        {TOP_STATS.map((data, index) => (
          <div key={index} className="top-stats-card-items">
            <OverviewStatsCardCompact {...data} />
          </div>
        ))}
      </div>

      <div className="overview-stats-card">
        <Card>
          <Card.Body>
            <Card.Title className="text-center fw-bold fs-4">
              Trip Types
            </Card.Title>

            <Card.Body>
              <div className="row justify-content-around" id="trip-types-chart">
                <div className="col-2 d-flex flex-column align-items-center">
                  <ReactApexChart
                    options={{
                      ...CHART_OPTIONS,
                      labels: ["One Way", "Round Trip", "Multi-City"],
                    }}
                    series={[44, 55, 41]}
                    type="donut"
                  />
                  <ButtonGroup className="trip-type-chart-data-switch">
                    <Button className="active">Ticket</Button>
                    <Button>GMV</Button>
                  </ButtonGroup>
                </div>
                <div className="col-2 d-flex  flex-column align-items-center">
                  <ReactApexChart
                    options={{
                      ...CHART_OPTIONS,
                      labels: ["Domestic", "International"],
                    }}
                    series={[44, 55]}
                    type="donut"
                  />
                  <ButtonGroup className="trip-type-chart-data-switch">
                    <Button className="active">Ticket</Button>
                    <Button>GMV</Button>
                  </ButtonGroup>
                </div>
              </div>
            </Card.Body>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
};

export default FlightVerticalInsights;
