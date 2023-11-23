import React from 'react';
import BusinessOverview from '../../components/Overview/BusinessOverview';
import SalesConversion from '../../components/Overview/SalesConversion';
import VerticalInsights from '../../components/Overview/VerticalInsights';

const Overview = () => {
  return (
    <div id="overview-page">
      <div className="overview-section-card">
        <BusinessOverview />
      </div>
      <div className="overview-section-card">
        <SalesConversion />
      </div>
      <div id="overview-vertical-insights-tabs">
        <VerticalInsights />
      </div>
    </div>
  );
};

export default Overview;
