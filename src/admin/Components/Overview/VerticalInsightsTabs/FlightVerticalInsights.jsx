import React from "react";
import OverviewHeaderWithRange from "../Shared/OverviewHeaderWithRange";
import FlightTransactionStatCards from "./FlightVerticalInsightsComponents/FlightTransactionStatCards";
import TopAirlinesBarChart from "./FlightVerticalInsightsComponents/TopAirlinesBarChart";
import TopFlightStatsCard from "./FlightVerticalInsightsComponents/TopFlightStatsCard";
import TopRoutesBarChart from "./FlightVerticalInsightsComponents/TopRoutesBarChart";
import TransactionSummaryOverviewTable from "./FlightVerticalInsightsComponents/TransactionSummaryOverviewTable";
import TripTypesDonutCharts from "./FlightVerticalInsightsComponents/TripTypesDonutCharts";

const FlightVerticalInsights = () => {
  return (
    <div id="flight-insights">
      <OverviewHeaderWithRange
        title="Vertical Insights"
        headerTitleClass="h4"
      />

      <TopFlightStatsCard />

      <div className="overview-stats-card">
        <TripTypesDonutCharts />
      </div>

      <div className="overview-stats-card">
        <div className="row">
          <div className="col-md-3 ">
            <FlightTransactionStatCards />
          </div>

          <div className="col-md-9">
            <div className="row gy-2">
              <div className="col-md-6">
                <TopAirlinesBarChart />
              </div>
              <div className="col-md-6">
                <TopRoutesBarChart />
              </div>
              <div className="col-md-12">
                <TransactionSummaryOverviewTable />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightVerticalInsights;
