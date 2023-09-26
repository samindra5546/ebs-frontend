import React, { useState } from "react";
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

const TripTypesDonutCharts = ({ insightData = {} }) => {
  const [tripTypeSwitch, setTripTypeSwitch] = useState(1);
  const [tripLocaleSwitch, setTripLocaleSwitch] = useState(1);

  const TRIP_TYPE_CHART_DATA = [
    insightData[tripTypeSwitch === 1 ? "oneWayTicket" : "oneWayGMV"] ?? 0,
    insightData[tripTypeSwitch === 1 ? "roundTripTicket" : "roundTripGMV"] ?? 0,
    insightData[tripTypeSwitch === 1 ? "multiCityTicket" : "multiCityGMV"] ?? 0,
  ];

  const TRIP_LOCALE_CHART_DATA = [
    insightData[tripLocaleSwitch === 1 ? "domesticTicket" : "domesticGMV"] ?? 0,
    insightData[
      tripLocaleSwitch === 1 ? "internationalTicket" : "internationalGMV"
    ] ?? 0,
  ];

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
              series={TRIP_TYPE_CHART_DATA}
              type="donut"
            />

            <div className="switcher-position">
              <DataTypeSwitcherBtn
                value={tripTypeSwitch}
                onChange={setTripTypeSwitch}
              />
            </div>
          </div>

          <div className="col-2 d-flex  flex-column align-items-stretch">
            <ReactApexChart
              options={{
                ...CHART_OPTIONS,
                labels: ["Domestic", "International"],
              }}
              series={TRIP_LOCALE_CHART_DATA}
              type="donut"
            />

            <div className="switcher-position">
              <DataTypeSwitcherBtn
                value={tripLocaleSwitch}
                onChange={setTripLocaleSwitch}
              />
            </div>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default TripTypesDonutCharts;
