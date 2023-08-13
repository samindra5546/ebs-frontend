import React from "react";
import ReactApexChart from "react-apexcharts";
import { Card } from "react-bootstrap";

const TOP_ROUTES_CHART_OPTIONS = {
  chart: {
    type: "bar",
    toolbar: {
      show: false,
    },
  },
  plotOptions: {
    bar: {
      borderRadius: 4,
      horizontal: true,
    },
  },
  dataLabels: {
    enabled: false,
  },
  xaxis: {
    categories: [
      "CXB-DAC",
      "DAC-CXB",
      "DAC-CXB",
      "DAC-ZYL",
      "CGP-DAC",
      "DAC-CPG",
      "DAC-CXB",
      "DAC-BKK",
      "DAC-LHR",
      "DAC-LIS",
    ],
  },
};

const TopRoutesBarChart = () => {
  return (
    <Card>
      <Card.Title className="text-center fw-bold fs-4 mt-2">
        Top Routes
      </Card.Title>
      <Card.Body>
        <ReactApexChart
          options={TOP_ROUTES_CHART_OPTIONS}
          series={[
            {
              data: [400, 430, 448, 470, 540, 580, 690, 1100, 1200, 1380],
            },
          ]}
          type="bar"
          height={400}
        />
      </Card.Body>
    </Card>
  );
};

export default TopRoutesBarChart;
