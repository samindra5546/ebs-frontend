import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import { Form } from "react-bootstrap";
import OverviewHeaderWithRange from "./Shared/OverviewHeaderWithRange";

const series = [
  {
    name: "series1",
    data: [31, 40, 28, 51, 42, 109, 100],
  },
  {
    name: "series2",
    data: [11, 32, 45, 32, 34, 52, 41],
  },
];

const options = {
  chart: {
    height: 350,
    type: "area",
    toolbar: {
      show: false,
    },
  },
  dataLabels: {
    enabled: false,
  },
  stroke: {
    show: true,
    curve: "straight",
    width: 0,
  },
  xaxis: {
    type: "datetime",
    categories: [
      "2018-09-19T00:00:00.000Z",
      "2018-09-19T01:30:00.000Z",
      "2018-09-19T02:30:00.000Z",
      "2018-09-19T03:30:00.000Z",
      "2018-09-19T04:30:00.000Z",
      "2018-09-19T05:30:00.000Z",
      "2018-09-19T06:30:00.000Z",
    ],
  },
  legend: {
    show: true,
    position: "top",
    horizontalAlign: "start",
    fontSize: "14px",
    fontWeight: 400,
    markers: {
      width: 12,
      height: 12,
      radius: 2,
    },
    itemMargin: {
      horizontal: 10,
    },
  },
  tooltip: {
    x: {
      format: "dd/MM/yy HH:mm",
    },
  },
};

const SalesConversion = () => {
  const [selectedOption, setSelectedOption] = useState(0);

  return (
    <div>
      <OverviewHeaderWithRange title="Sales Conversion" />
      <div className="row">
        <div id="overview-sales-chart" className="col-lg-10">
          <ReactApexChart
            options={options}
            series={series}
            type="area"
            height={350}
          />
        </div>

        <div className="col-lg-2">
          <Form className="d-flex flex-column justify-content-center h-100 gap-2">
            {new Array(5).fill(0).map((_, i) => (
              <Form.Check
                checked={selectedOption === i}
                onChange={() => setSelectedOption(i)}
                key={`default-${i}`}
                type={"radio"}
                id={`default-${i}`}
                label={`Type ${i}`}
              />
            ))}
          </Form>
        </div>
      </div>
    </div>
  );
};

export default SalesConversion;
