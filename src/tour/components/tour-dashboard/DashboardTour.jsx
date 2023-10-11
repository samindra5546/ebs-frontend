import React from "react";
import { CardComponent } from "./CardComponent";
import { useTourQuery } from "../../tour-api/tourQueryClient";

export const DashboardTour = () => {
  const {
    isSuccess: isSuccessBookedPackageTourCount,
    isLoading: isLoadingBookedPackageTourCount,
    isError: isErrorBookedPackageTourCount,
    error: errorBookedPackageTourCount,
    data: dataBookedPackageTourCount,
  } = useTourQuery(
    "booked_package_tour_count",
    `/dashboards/bookedPackageCount`,
  );

  const {
    isSuccess: isSuccessBookedPackageHajjCount,
    isLoading: isLoadingBookedPackageHajjCount,
    isError: isErrorBookedPackageHajjCount,
    error: errorBookedPackageHajjCount,
    data: dataBookedPackageHajjCount,
  } = useTourQuery("booked_package_hajj_count", `/booked-package-hajj-count`);

  console.log("dataBookedPackageTourCount", dataBookedPackageTourCount);
  console.log("dataBookedPackageHajjCount", dataBookedPackageHajjCount);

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
