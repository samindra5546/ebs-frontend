import React, { Suspense } from "react";
import { Outlet } from "react-router-dom";
import CustomLoading from "../flight/components/SharedLayouts/CustomLoading";
import ConfigurationProvider from "../flight/context/ConfigurationProvider";

const FlightAdminOutlet = () => {
  return (
    <Suspense fallback={<CustomLoading />}>
      {/* 
        This is a mock outlet that shows how other admin projects will
        override default query client of react-query for their respective
        backends.
        */}
      {/* <QueryClientProvider client={flightQueryClient}> */}

      <ConfigurationProvider>
        <Outlet />
      </ConfigurationProvider>
      {/* </QueryClientProvider> */}
    </Suspense>
  );
};

export default FlightAdminOutlet;
