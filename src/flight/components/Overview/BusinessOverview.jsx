import moment from "moment";
import React, { useState } from "react";
import OverviewHeaderWithRange from "./Shared/OverviewHeaderWithRange";
import OverviewStatsCard from "./Shared/OverviewStatsCard";

const CARD_DATA = [
  {
    title: "Search",
    titlePropertyKey: "totalSearch",
    apiEndpoint: "/api/Dashboard/GetDashboardSearchInfo",
  },
  {
    title: "Bookings",
    titlePropertyKey: "totalBooking",
    apiEndpoint: "/api/Dashboard/GetDashboardBookingInfo",
  },
  {
    title: "Revenue",
    titlePropertyKey: "totalRevenue",
    apiEndpoint: "/api/Dashboard/GetDashboardRevenueInfo",
  },
  {
    title: "Customers",
    titlePropertyKey: "totalCustomer",
    apiEndpoint: "/api/Dashboard/GetDashboardCustomerInfo",
  },
  {
    title: "Website Traffic",
    apiEndpoint: "/api/Dashboard/GetDashboardWebsiteTrafficInfo",
  },
  {
    title: "Traffic Behavior",
    apiEndpoint: "/api/Dashboard/GetDashboardTrafficBehaviorInfo",
  },
  {
    title: "App Installs",
    apiEndpoint: "/api/Dashboard/GetDashboardAppInstallInfo",
  },
  {
    title: "Users",
    apiEndpoint: "/api/Dashboard/GetDashboardUserInfo",
  },
];

const BusinessOverview = () => {
  const [filterDateFrom, setFilterDateFrom] = useState(
    moment().format("YYYY-MM-DD"),
  );

  return (
    <div>
      <OverviewHeaderWithRange
        title="Business Overview"
        filterDateFrom={filterDateFrom}
        setFilterDateFrom={setFilterDateFrom}
      />

      <div className="row gy-4 pb-4">
        {CARD_DATA.map((data, index) => {
          return (
            <div key={index} className="col-lg-3">
              <OverviewStatsCard
                {...data}
                key={index}
                filterDateFrom={filterDateFrom}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BusinessOverview;
