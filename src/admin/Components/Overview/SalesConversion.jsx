import moment from "moment";
import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import { Form } from "react-bootstrap";
import OverviewHeaderWithRange from "./Shared/OverviewHeaderWithRange";

const series = [
  {
    name: "Search",
    data: [31, 40, 28, 51, 42, 109, 100],
  },
  {
    name: "Book",
    data: [11, 32, 45, 32, 34, 52, 41],
  },
  {
    name: "Sale",
    data: [78, 81, 80, 45, 34, 12, 40],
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

const CHART_DATA_TYPES = ["Flights", "Hotels", "Tours", "Others"];

const SalesConversion = () => {
  const [selectedOption, setSelectedOption] = useState(0);
  const [filterDateFrom, setFilterDateFrom] = useState(
    moment().format("YYYY-MM-DD")
  );

  return (
    <div>
      <OverviewHeaderWithRange
        title="Sales Conversion"
        filterDateFrom={filterDateFrom}
        setFilterDateFrom={setFilterDateFrom}
      />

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
            {CHART_DATA_TYPES.map((title, i) => (
              <Form.Check
                checked={selectedOption === i}
                onChange={() => setSelectedOption(i)}
                key={`default-${i}`}
                type={"radio"}
                id={`default-${i}`}
                label={title}
              />
            ))}
          </Form>
        </div>
      </div>
    </div>
  );
};

export default SalesConversion;
