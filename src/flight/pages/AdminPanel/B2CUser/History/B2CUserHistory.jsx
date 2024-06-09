import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import B2CUserHistoryHeader from '../../../../components/B2CUser/History/B2CUserHistoryHeader';
import B2CUserInformation from '../../../../components/B2CUser/History/B2CUserInformation';
import B2CUserHistoryFlightBookingListTable from '../../../../components/B2CUser/History/Flight/B2CUserHistoryFlightBookingListTable';
import B2CUserHistoryGreetingsBookingListTable from '../../../../components/B2CUser/History/Greetings/B2CUserHistoryGreetingsBookingListTable';
import B2CUserHistoryGroupFareBookingListTable from '../../../../components/B2CUser/History/GroupFare/B2CUserHistoryGroupFareBookingListTable';
import CustomLoading from '../../../../components/SharedLayouts/CustomLoading';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import flightAPI from '../../../../helpers/flightAPI';
import flightQueryClient from '../../../../helpers/flightQueryClient';
import greetingsQueryClient from './../../../../../greetings/helpers/greetingsQueryClient';
import groupFareQueryClient from './../../../../../groupFare/helpers/groupFareQueryClient';
import B2CUserHistoryTourBookingListTable from '../../../../components/B2CUser/History/Tour/B2CUserHistoryTourBookingListTable';
import B2CUserHistoryVisaBookingListTable from '../../../../components/B2CUser/History/Visa/B2CUserHistoryVisaBookingListTable';
import B2CUserHistoryHajjUmrahBookingListTable from '../../../../components/B2CUser/History/HajjUmrah/B2CUserHistoryHajjUmrahBookingListTable';
import WithQueryProvider from '../../../../components/B2CUser/History/Tour/WithQueryProvider';
import WithQueryProviderHajjUmrah from '../../../../components/B2CUser/History/HajjUmrah/WithQueryProviderhajjUmrah';

export default function B2CUserHistory() {
  //#region defination
  const [currentTabId, setCurretTabId] = useState(1);
  const navigate = useNavigate();
  const { state } = useLocation();
  const { id: userId } = useParams();
  const { setPage } = useUrlPagination();

  const serviceList = {
    1: {
      component: B2CUserHistoryFlightBookingListTable,
      queryClient: flightQueryClient,
      title: 'Flight'
    },
    2: {
      component: B2CUserHistoryGroupFareBookingListTable,
      queryClient: groupFareQueryClient,
      title: 'Group Fare'
    },
    3: {
      component: B2CUserHistoryGreetingsBookingListTable,
      queryClient: greetingsQueryClient,
      title: 'Meet & Greet'
    },
    4: {
      component: WithQueryProvider,
      queryClient: flightQueryClient,
      title: 'Tour'
    },
    5: {
      component: B2CUserHistoryVisaBookingListTable,
      queryClient: flightQueryClient,
      title: 'Visa'
    },
    6: {
      component: WithQueryProviderHajjUmrah,
      queryClient: flightQueryClient,
      title: 'Hajj & Umrah'
    }
  };

  const serviceListForMap = Object.entries(serviceList);

  const setFirstPage = () => setPage(1);

  //#endregion

  //#region query
  const {
    data: { data: { data: b2cUserDetails = {} } = {} } = {},
    isFetching: userDetailsLoading
  } = useQuery({
    queryKey: ['b2cUserDetailsData'],
    queryFn: () =>
      flightAPI(`/api/B2CUser/GetB2CUserInformationById?UserId=${userId}`),
    enabled: !!userId
  });
  //#endregion

  const isBackCallback = () => {
    navigate('/b2c-user-list');
  };

  //#region presentation
  return (
    <div>
      <PageTitle
        activeMenu="B2C User List"
        motherMenu="User Management"
        isBackCallback={isBackCallback}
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
              // setFirstPage();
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
                    <ServiceComponent {...state} />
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
