import { startOfToday } from 'date-fns';
import moment from 'moment';
import React from 'react';
import { CardTitle } from 'react-bootstrap';
import { DateRangePicker } from 'rsuite';
import AirlineWiseSummary from '../components/Overview/AirlineWiseSummary';
import BookingWiseRatio from '../components/Overview/BookingWiseRatio';
import GMVTarget from '../components/Overview/GMVTarget';
import GMVWiseRatio from '../components/Overview/GMVWiseRatio';
import RouteWiseSummary from '../components/Overview/RouteWiseSummary';
import TransactionWiseSummary from '../components/Overview/TransactionWiseSummary';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';

const Overview = () => {
  const handleDateChange = (date) => {
    const fromDate = moment(date[0])?.format('YYYY-MM-DD');
    const toDate = moment(date[0])?.format('YYYY-MM-DD');
    dashboardMutate({ fromDate, toDate });
  };

  const { mutate: dashboardMutate, isLoading: dashboardMutateLoading } =
    useAdminPanelCreate({
      endpoint: 'api/Dashboard/GetDashboardData',
      onSuccess: () => {}
    });

  return (
    <div id="overview-page">
      <div className="overview-section-card">
        <div className="mb-3 d-flex align-items-center justify-content-between">
          <CardTitle>Dashboard</CardTitle>
          <DateRangePicker
            onChange={(e) => handleDateChange(e)}
            placement="leftStart"
            ranges={[
              {
                label: 'Today',
                value: [startOfToday(), new Date()]
              },
              {
                label: 'Last 7 days',
                value: [
                  new Date(new Date().setDate(new Date().getDate() - 7)),
                  new Date()
                ]
              },
              {
                label: 'Last 30 days',
                value: [
                  new Date(new Date().setDate(new Date().getDate() - 30)),
                  new Date()
                ]
              }
            ]}
          />
        </div>
        <hr />
        <div className="row">
          <div className="col-md-4 pb-4">
            <RouteWiseSummary />
          </div>
          <div className="col-md-4 pb-4">
            <TransactionWiseSummary />
          </div>
          <div className="col-md-4 pb-4">
            <AirlineWiseSummary />
          </div>
          <div className="col-md-4 pb-4">
            <GMVTarget />
          </div>
          <div className="col-md-4 pb-4">
            <GMVWiseRatio />
          </div>
          <div className="col-md-4 pb-4">
            <BookingWiseRatio />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
