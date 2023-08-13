import React from "react";
import ReactApexChart from "react-apexcharts";
import { Card } from "react-bootstrap";

const TOP_AIRLINE_CHART_OPTIONS = {
  chart: {
    type: "bar",
    stacked: true,
    toolbar: {
      show: false,
    },
  },
  plotOptions: {
    bar: {
      horizontal: false,
      dataLabels: {
        total: {
          enabled: false,
        },
      },
    },
  },
  xaxis: {
    type: "datetime",
    categories: [
      "01/01/2011 GMT",
      "01/02/2011 GMT",
      "01/03/2011 GMT",
      "01/04/2011 GMT",
      "01/05/2011 GMT",
      "01/06/2011 GMT",
    ],
  },
  legend: {
    position: "bottom",
    offsetX: -10,
    offsetY: 8,
  },
  fill: {
    opacity: 1,
  },
};

const TopAirlinesBarChart = () => {
  return (
    <Card>
      <Card.Title className="text-center fw-bold fs-4 mt-2">
        Top Airlines
      </Card.Title>
      <Card.Body>
        <ReactApexChart
          options={TOP_AIRLINE_CHART_OPTIONS}
          series={[
            {
              name: "PRODUCT A",
              data: [44, 55, 41, 67, 22, 43],
            },
            {
              name: "PRODUCT B",
              data: [13, 23, 20, 8, 13, 27],
            },
          ]}
          type="bar"
          height={400}
        />
      </Card.Body>
    </Card>
  );
};

export default TopAirlinesBarChart;
