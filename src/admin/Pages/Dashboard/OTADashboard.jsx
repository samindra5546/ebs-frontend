import React from "react";
import DashboardSummary from "../../Components/Dashboard/DashboardSummary/DashboardSummary";
import HighestSellingAirlinesChart from "../../Components/Dashboard/Charts/HighestSellingAirlinesChart";
import HighestSellingRoutesChart from "../../Components/Dashboard/Charts/HighestSellingRoutesChart";
import HighestSellingSuppliersChart from "../../Components/Dashboard/Charts/HighestSellingSuppliersChart";
import DashboardInformationSearch from "../../Components/Dashboard/DashboardInformationSearch/DashboardInformationSearch";

const OTADashboard = () => {
  return (
    <>
      <div className="row">
        <div className="col-xl-12">
          <DashboardInformationSearch />
        </div>
        <div className="col-xl-12">
          <DashboardSummary />
        </div>
        <div className="col-xl-6">
          <HighestSellingAirlinesChart />
        </div>
        <div className="col-xl-6">
          <HighestSellingRoutesChart />
        </div>
        <div className="col-xl-6">
          <HighestSellingSuppliersChart />
        </div>
        <div className="col-xl-6">
          <HighestSellingAirlinesChart />
        </div>
      </div>
    </>
  );
};

export default OTADashboard;
