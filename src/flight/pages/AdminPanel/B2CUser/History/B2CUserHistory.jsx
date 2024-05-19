import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import crmAPI from '../../../../../crm/utilities/crmAPI';
import B2CUserHistoryBookingListTable from '../../../../components/B2CUser/History/B2CUserHistoryBookingListTable';
import B2CUserHistoryHeader from '../../../../components/B2CUser/History/B2CUserHistoryHeader';
import B2CUserInformation from '../../../../components/B2CUser/History/B2CUserInformation';
import CustomLoading from '../../../../components/SharedLayouts/CustomLoading';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import flightQueryClient from '../../../../helpers/flightQueryClient';
import codQueryClient from './../../../../../cashOnDelivery/helpers/codQueryClient';
import greetingsQueryClient from './../../../../../greetings/helpers/greetingsQueryClient';
import groupFareQueryClient from './../../../../../groupFare/helpers/groupFareQueryClient';

export default function B2CUserHistory() {
  //#region defination
  const [currentTabId, setCurretTabId] = useState(1);

  const { id: userId } = useParams();
  const { setPage } = useUrlPagination();

  const serviceList = {
    1: {
      component: B2CUserHistoryBookingListTable,
      queryClient: flightQueryClient,
      title: 'Flight'
    },
    2: {
      queryClient: flightQueryClient,
      title: 'Tour'
    },
    3: {
      queryClient: flightQueryClient,
      title: 'Visa'
    },
    4: {
      queryClient: flightQueryClient,
      title: 'Travel Insurance'
    },
    5: {
      queryClient: groupFareQueryClient,
      title: 'Group Fare'
    },
    6: {
      queryClient: greetingsQueryClient,
      title: 'Meet and Greet'
    },
    7: {
      queryClient: flightQueryClient,
      title: 'Hotel'
    },
    8: {
      queryClient: flightQueryClient,
      title: 'Umrah'
    },
    9: {
      queryClient: codQueryClient,
      title: 'Cash on Delivery'
    }
  };

  const serviceListForMap = Object.entries(serviceList);

  const setFirstPage = () => setPage(1);

  //#endregion

  //#region query
  const {
    data: { data: { data: b2cUserDetails = {} } = {} } = {},
    isLoading: userDetailsLoading
  } = useQuery({
    queryKey: ['b2cUserDetailsData'],
    queryFn: () => crmAPI(`/api/Report/GetCustomerDetails?UserId=${userId}`),
    enabled: !!userId
  });
  //#endregion

  //#region presentation
  return (
    <div>
      <PageTitle
        activeMenu="B2C User List"
        motherMenu="User Management"
        isBack={true}
      />

      {/* user info card */}
      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">B2C User History</h4>
          </div>
        </div>

        <div className="card-body table-container">
          <div className="row">
            {userDetailsLoading ? (
              <CustomLoading fullscreen={false} />
            ) : (
              <>
                <div className="col-xl-12">
                  <B2CUserHistoryHeader data={b2cUserDetails} />
                </div>
                <div className="col-xl-12 mt-5">
                  <B2CUserInformation data={b2cUserDetails} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* service details card */}
      <div className="card">
        <div className="card-header pb-0">
          <Tabs
            id="service-tabs"
            className="custom-tab border-0"
            activeKey={currentTabId}
            onSelect={(key) => {
              setCurretTabId(key);
              setFirstPage();
              console.log(key, typeof key);
            }}>
            {serviceListForMap.map(([serviceId, service]) => {
              return (
                <Tab
                  key={serviceId}
                  eventKey={serviceId}
                  title={service.title}
                />
              );
            })}
          </Tabs>
        </div>

        <div className="card-body pt-3">
          {serviceListForMap.map(([serviceId, service]) => {
            const ServiceComponent = service.component;
            return (
              !!ServiceComponent &&
              currentTabId.toString() === serviceId.toString() && (
                <div key={serviceId}>
                  <QueryClientProvider client={service.queryClient}>
                    <ServiceComponent />
                  </QueryClientProvider>
                </div>
              )
            );
          })}
        </div>
      </div>
    </div>
  );
  //#endregion
}
