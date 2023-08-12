import React from "react";
import ReactApexChart from "react-apexcharts";
import { Button, ButtonGroup, Card, ProgressBar, Table } from "react-bootstrap";
import ReactPagination from "../../SharedLayouts/ReactPagination";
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

const TOP_AIRLINE_CHART_OPTIONS = {
  chart: {
    type: "bar",
    height: 100,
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

const TOP_ROUTES_CHART_OPTIONS = {
  chart: {
    type: "bar",
    height: 350,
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
      "South Korea",
      "Canada",
      "United Kingdom",
      "Netherlands",
      "Italy",
      "France",
      "Japan",
      "United States",
      "China",
      "Germany",
    ],
  },
};

const TRANSACTION_SUMMARY_TABLE_FIELDS = [
  "bKash",
  "Others",
  "SCB",
  "Brac Bank",
  "City Bank",
  "EBL",
  "MTB",
  "UCB",
  "Nagad",
];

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
          <Card.Title className="text-center fw-bold fs-4 mt-2">
            Trip Types
          </Card.Title>

          <Card.Body>
            <div
              className="row justify-content-around pb-3"
              id="trip-types-chart"
            >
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
        </Card>
      </div>

      <div className="overview-stats-card">
        <div className="row">
          <div className="col-md-3 d-flex flex-column gap-2">
            {new Array(6).fill(null).map((_, index) => (
              <div key={index}>
                <OverviewStatsCardCompact />
              </div>
            ))}
          </div>
          <div className="col-md-9">
            <div className="row gy-2">
              <div className="col-md-6">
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
                      // height={350}
                    />
                  </Card.Body>
                </Card>
              </div>
              <div className="col-md-6">
                <Card>
                  <Card.Title className="text-center fw-bold fs-4 mt-2">
                    Top Routes
                  </Card.Title>
                  <Card.Body>
                    <ReactApexChart
                      options={TOP_ROUTES_CHART_OPTIONS}
                      series={[
                        {
                          data: [
                            400, 430, 448, 470, 540, 580, 690, 1100, 1200, 1380,
                          ],
                        },
                      ]}
                      type="bar"
                      // height={350}
                    />
                  </Card.Body>
                </Card>
              </div>
              <div className="col-md-12">
                <Card>
                  <Card.Title className="text-center fw-bold fs-4 mt-2">
                    Transactions Summary Overview
                  </Card.Title>
                  <Card.Body id="transactions-summary-table">
                    <Table className="text-center">
                      <thead>
                        <tr>
                          <th>Channel</th>
                          <th>Ticket Volume</th>
                          <th>GMV</th>
                          <th>Received</th>
                          <th>Due</th>
                        </tr>
                      </thead>
                      <tbody>
                        {TRANSACTION_SUMMARY_TABLE_FIELDS.map(
                          (field, index) => {
                            // Generate random number and progress value
                            const randomNumber = Math.floor(
                              Math.random() * 10000
                            );
                            const randomProgress = Math.floor(
                              (randomNumber / 10000) * 100
                            ); // Calculate progress based on random number

                            return (
                              <tr key={index}>
                                <td>{field}</td>
                                <td>
                                  <div className="d-flex align-items-center justify-content-center gap-2">
                                    <span>{randomNumber}</span>
                                    <ProgressBar
                                      now={randomProgress}
                                      className="flex-grow-1"
                                    />
                                  </div>
                                </td>
                                <td>
                                  <div className="d-flex align-items-center justify-content-center gap-2">
                                    <span>{randomNumber}</span>
                                    <ProgressBar
                                      now={randomProgress}
                                      className="flex-grow-1"
                                    />
                                  </div>
                                </td>
                                <td>
                                  <div className="d-flex align-items-center justify-content-center gap-2">
                                    <span>{randomNumber}</span>
                                    <ProgressBar
                                      now={randomProgress}
                                      className="flex-grow-1"
                                    />
                                  </div>
                                </td>
                                <td>
                                  <div className="d-flex align-items-center justify-content-center gap-2">
                                    <span>{randomNumber}</span>
                                    <ProgressBar
                                      now={randomProgress}
                                      className="flex-grow-1"
                                    />
                                  </div>
                                </td>
                              </tr>
                            );
                          }
                        )}
                      </tbody>
                    </Table>
                    <div className="d-flex justify-content-between align-items-center my-3">
                      <div className="flex-grow-1 d-flex justify-content-center">
                        <ButtonGroup className="data-type-switch-btn">
                          <Button className="active">Ticket</Button>
                          <Button>GMV</Button>
                        </ButtonGroup>
                      </div>
                      <div>
                        <ReactPagination
                          currentPage={1}
                          setCurrentPage={console.log}
                          totalPages={3}
                        />
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightVerticalInsights;
