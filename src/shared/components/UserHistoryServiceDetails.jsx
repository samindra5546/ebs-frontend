import { QueryClientProvider } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import B2CUserHistoryFlightBookingListTable from '../../adminPanel/components/AdminPanel/B2CUser/History/Flight/B2CUserHistoryFlightBookingListTable';
import B2CUserHistoryGreetingsBookingListTable from '../../adminPanel/components/AdminPanel/B2CUser/History/Greetings/B2CUserHistoryGreetingsBookingListTable';
import B2CUserHistoryGroupFareBookingListTable from '../../adminPanel/components/AdminPanel/B2CUser/History/GroupFare/B2CUserHistoryGroupFareBookingListTable';
import B2CUserHistoryTourBookingListTable from '../../adminPanel/components/AdminPanel/B2CUser/History/Tour/B2CUserHistoryTourBookingListTable';
import B2CUserHistoryVisaBookingListTable from '../../adminPanel/components/AdminPanel/B2CUser/History/Visa/B2CUserHistoryVisaBookingListTable';
import flightQueryClient from '../../flight/helpers/flightQueryClient';
import greetingsQueryClient from '../../greetings/helpers/greetingsQueryClient';
import groupFareQueryClient from '../../groupFare/helpers/groupFareQueryClient';
import { tourQueryClient } from '../../tour/tour-api/tourQueryClient';
import { visaQueryClient } from '../../visa/visa-api/visaQueryClient';

export default function UserHistoryServiceDetails({ className = '' }) {
  //#region defination
  const [currentTabId, setCurretTabId] = useState(1);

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
      component: B2CUserHistoryTourBookingListTable,
      queryClient: tourQueryClient,
      title: 'Tour'
    },
    5: {
      component: B2CUserHistoryVisaBookingListTable,
      queryClient: visaQueryClient,
      title: 'Visa'
    },
    6: {
      component: B2CUserHistoryTourBookingListTable,
      queryClient: tourQueryClient,
      title: 'Hajj & Umrah'
    }
  };

  const serviceListForMap = Object.entries(serviceList);

  return (
    <div className={`card ${className}`}>
      {/* service details card */}
      <div className="card-header pb-0">
        <Tabs
          id="service-tabs"
          className="custom-tab border-0"
          activeKey={currentTabId}
          onSelect={(key) => {
            setCurretTabId(key);
          }}>
          {serviceListForMap.map(([serviceId, service]) => {
            return (
              <Tab key={serviceId} eventKey={serviceId} title={service.title} />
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
                  <ServiceComponent currentTabId={currentTabId} />
                </QueryClientProvider>
              </div>
            )
          );
        })}
      </div>
    </div>
  );
  //#endregion
}

