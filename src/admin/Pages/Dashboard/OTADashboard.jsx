import React, { useState } from "react";
import DashboardSummary from "../../Components/Dashboard/DashboardSummary/DashboardSummary";
import HighestSellingAirlinesChart from "../../Components/Dashboard/Charts/HighestSellingAirlinesChart";
import HighestSellingRoutesChart from "../../Components/Dashboard/Charts/HighestSellingRoutesChart";
import HighestSellingSuppliersChart from "../../Components/Dashboard/Charts/HighestSellingSuppliersChart";
import DashboardInformationSearch from "../../Components/Dashboard/DashboardInformationSearch/DashboardInformationSearch";
import { useQuery } from "@tanstack/react-query";
import HighestSellingCitiesChart from "../../Components/Dashboard/Charts/HighestSellingCitiesChart";
import Loader from "../../Components/SharedLayouts/Loader";
import dateFormater from "../../utils/dateFormater";

const OTADashboard = () => {
  const [fromDate, setFromDate] = useState(dateFormater(new Date()) ?? "");
  const [toDate, setToDate] = useState(dateFormater(new Date()) ?? "");

  const { isLoading, data: { data: dashboardData = [] } = {} } = useQuery([
    `/api/Dashboard/GetDashboardInformation?FromDate=${fromDate}&ToDate=${toDate}`,
    fromDate,
    toDate,
  ]);

  return (
    <>
      <div className="row">
        <div className="col-xl-12">
          <DashboardInformationSearch
            fromDate={fromDate}
            toDate={toDate}
            setFromDate={setFromDate}
            setToDate={setToDate}
          />
        </div>
        <div className="col-xl-12">
          {Boolean(isLoading) ? (
            <Loader />
          ) : (
            <DashboardSummary summaryData={dashboardData} />
          )}
        </div>
        <div className="col-xl-6">
          {Boolean(isLoading) ? (
            <Loader />
          ) : (
            <HighestSellingAirlinesChart
              cData={dashboardData.highestSellingAirlines}
            />
          )}
        </div>
        <div className="col-xl-6">
          {Boolean(isLoading) ? (
            <Loader />
          ) : (
            <HighestSellingRoutesChart
              cData={dashboardData.highestSellingRoutes}
            />
          )}
        </div>
        <div className="col-xl-6">
          {Boolean(isLoading) ? (
            <Loader />
          ) : (
            <HighestSellingSuppliersChart
              cData={dashboardData.hightSellingSupplies}
            />
          )}
        </div>
        <div className="col-xl-6">
          {Boolean(isLoading) ? (
            <Loader />
          ) : (
            <HighestSellingCitiesChart
              cData={dashboardData.hightSellingCities}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default OTADashboard;
