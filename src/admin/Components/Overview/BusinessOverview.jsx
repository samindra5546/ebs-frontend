import React from "react";
import OverviewHeaderWithRange from "./Shared/OverviewHeaderWithRange";
import OverviewStatsCard from "./Shared/OverviewStatsCard";

const CARD_DATA = [
  {
    title: "Search",
    totalValue: "11,456",
    statsData: [
      {
        field: "Flight",
        value: "9,304",
      },
      {
        field: "Hotels",
        value: "703",
      },
      {
        field: "Tours",
        value: "197",
      },
    ],
  },
  {
    title: "Bookings",
    totalValue: "1,456",
    statsData: [
      {
        field: "Flight",
        value: "9,304",
      },
      {
        field: "Hotels",
        value: "703",
      },
      {
        field: "Tours",
        value: "197",
      },
    ],
  },
  {
    title: "Revenue",
    totalValue: "25,153,456",
    statsData: [
      {
        field: "Flight",
        value: "9,304",
      },
      {
        field: "Hotels",
        value: "703",
      },
      {
        field: "Tours",
        value: "197",
      },
    ],
  },
  {
    title: "Customers",
    totalValue: "1,456",
    statsData: [
      {
        field: "Flight",
        value: "9,304",
      },
      {
        field: "Hotels",
        value: "703",
      },
      {
        field: "Tours",
        value: "197",
      },
    ],
  },
  {
    title: "Website Traffic",
    statsData: [
      {
        field: "Unique Visitors",
        value: "304",
      },
      {
        field: "New Visitors",
        value: "203",
      },
      {
        field: "Repeat Visitor",
        value: "101",
      },
    ],
  },
  {
    title: "Traffic Behavior",
    statsData: [
      {
        field: "Average Session",
        value: "5:07",
      },
      {
        field: "Bounce Rate",
        value: "34.5%",
      },
      {
        field: "Page per visit",
        value: "2.4",
      },
    ],
  },
  {
    title: "App Installs",
    statsData: [
      {
        field: "Android",
        value: "304",
      },
      {
        field: "IOS",
        value: "28",
      },
      {
        field: "Others",
        value: "0",
      },
    ],
  },
  {
    title: "Users",
    statsData: [
      {
        field: "Active Users",
        value: "304",
      },
      {
        field: "New Sign-ups",
        value: "28",
      },
      {
        field: "Uninstalls",
        value: "0",
      },
    ],
  },
];

const BusinessOverview = () => {
  return (
    <div className="overview-section-card">
      <OverviewHeaderWithRange title="Business Overview" />

      <div className="row">
        {CARD_DATA.map((data, index) => {
          return (
            <div key={index} className="col-lg-3">
              <OverviewStatsCard {...data} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BusinessOverview;
