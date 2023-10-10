import React from "react";
import { CardComponent } from "./CardComponent";

export const DashboardTour = () => {
  return (
    <div className="row">
      <div className="col-lg-4">
        <CardComponent
          name="General Inquiry"
          tourCount={1123}
          hajjCount={1321}
        />
      </div>
      <div className="col-lg-4">
        <CardComponent
          name="Tour Package Inquiry"
          tourCount={2123}
          hajjCount={2321}
        />
      </div>
      <div className="col-lg-4">
        <CardComponent
          name="Booked Package"
          tourCount={3123}
          hajjCount={3321}
        />
      </div>
    </div>
  );
};
