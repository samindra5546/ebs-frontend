import React from "react";
import ReactApexChart from "react-apexcharts";
import { Card } from "react-bootstrap";
import DataTypeSwitcherBtn from "./DataTypeSwitcherBtn";

const CHART_OPTIONS = {
  chart: {
    type: "donut",
  },
  responsive: [
    {
      breakpoint: 9999,
      options: {
        chart: {
          width: 400,
        },
      },
    },
  ],
  legend: {
    position: "right",
    offsetY: 60,
  },
  dataLabels: {
    enabled: false,
  },
  plotOptions: {
    pie: {
      expandOnClick: false,
      donut: {
        size: "50%",
      },
    },
  },
};

const TripTypesDonutCharts = () => {
  return (
    <Card>
      <Card.Title className="text-center fw-bold fs-4 mt-2">
        Trip Types
      </Card.Title>

      <Card.Body>
        <div
          className="row justify-content-around pb-3"
          id="trip-types-donut-chart"
        >
          <div className="col-2 d-flex flex-column align-items-stretch">
            <ReactApexChart
              options={{
                ...CHART_OPTIONS,
                labels: ["One Way", "Round Trip", "Multi-City"],
              }}
              series={[44, 55, 41]}
              type="donut"
            />
            <div className="switcher-position">
              <DataTypeSwitcherBtn />
            </div>
          </div>
          <div className="col-2 d-flex  flex-column align-items-stretch">
            <ReactApexChart
              options={{
                ...CHART_OPTIONS,
                labels: ["Domestic", "International"],
              }}
              series={[44, 55]}
              type="donut"
            />
            <div className="switcher-position">
              <DataTypeSwitcherBtn />
            </div>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default TripTypesDonutCharts;
