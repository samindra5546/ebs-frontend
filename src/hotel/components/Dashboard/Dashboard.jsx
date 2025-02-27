import { startOfToday } from 'date-fns';
import moment from 'moment';
import React, { useState } from 'react';
import { CardTitle } from 'react-bootstrap';
import { DateRangePicker } from 'rsuite';
import { PropertySummary } from './PropertySummary';
import { HotelTransactionWiseSummary } from './HotelTransactionWiseSummary';
import { HotelBookingSummary } from './HotelBookingSummary';
import { useGetQuery } from '../../../shared/api/Mutations';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { useCallback } from 'react';
import { debounce } from 'lodash';

export const Dashboard = () => {
  const { page, size, setPagination } = useUrlPagination();
  const [queryData, setQueryData] = useState({
    fromDate: moment().format('YYYY-MM-DD'), // Today's date
    toDate: moment().format('YYYY-MM-DD') // Today's date
  });

  const handleDateChange = useCallback(
    debounce((date) => {
      setQueryData({
        fromDate: moment(date[0]).format('YYYY-MM-DD'),
        toDate: moment(date[1]).format('YYYY-MM-DD')
      });
    }, 500), // Delay execution by 500ms
    []
  );

  const { data: hotelData, isLoading: isLoadingHotelData } = useGetQuery(
    ['hotelData', page, size, queryData?.fromDate, queryData?.toDate],
    `/dashboard/hotelWiseData`,
    {
      onSuccess: (res) => {
        if (res) {
          const { content, ...rest } = res;
          setPagination(rest);
        }
      },
      onError: () => {
        setPagination({ pageNumber: 1, pageSize: 10, totalElements: 0 });
      }
    },
    {
      fromDate: queryData?.fromDate ?? '',
      toDate: queryData?.toDate ?? '',
      pageNumber: page,
      pageSize: size
    }
  );

  const { data: transactionData, isLoading: isLoadingTransaction } =
    useGetQuery(
      ['transactionData', queryData?.fromDate, queryData?.toDate],
      `/dashboard/gatewayChannelWiseBooking`,
      {
        onSuccess: () => {}
      },
      {
        fromDate: queryData?.fromDate ?? '',
        toDate: queryData?.toDate ?? ''
      }
    );

  const { data: bookingSummaryData, isLoading: isLoadingBookingSummary } =
    useGetQuery(
      ['bookingSummaryData', queryData?.fromDate, queryData?.toDate],
      `/dashboard/bookingSummary`,
      {
        fromDate: queryData?.fromDate ?? '',
        toDate: queryData?.toDate ?? ''
      }
    );

  return (
    <div id="overview-page">
      <div className="overview-section-card">
        <div className="mb-3 d-flex align-items-center justify-content-between">
          <CardTitle>Dashboard</CardTitle>
          <DateRangePicker
            onChange={(e) => handleDateChange(e)}
            defaultValue={[new Date(), new Date()]}
            cleanable={false}
            placement="leftStart"
            ranges={[
              {
                label: 'Today',
                value: [startOfToday(), new Date()]
              },
              {
                label: 'Last 7 days',
                value: [
                  new Date(new Date().setDate(new Date().getDate() - 6)),
                  new Date()
                ]
              },
              {
                label: 'Last 30 days',
                value: [
                  new Date(new Date().setDate(new Date().getDate() - 29)),
                  new Date()
                ]
              }
            ]}
          />
        </div>
        <hr />
        <div className="row list no-padding">
          <div className="col-md-6 list-item">
            <div className="list-content">
              <PropertySummary
                data={hotelData?.content}
                isLoading={isLoadingHotelData}
              />
            </div>
          </div>
          <div className="col-md-6 list-item">
            <div className="list-content">
              <HotelTransactionWiseSummary
                data={transactionData}
                isLoading={isLoadingTransaction}
              />
            </div>
          </div>
          <div className="col-md-6 list-item">
            <div className="list-content">
              <HotelBookingSummary
                data={bookingSummaryData}
                isLoading={isLoadingBookingSummary}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
