import { QueryClientProvider } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';


export default function UserHistoryServiceDetails({ className = '' }) {
  //#region defination
  const [currentTabId, setCurretTabId] = useState(1);

  const serviceList = {};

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

