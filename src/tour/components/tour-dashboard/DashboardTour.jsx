import React, { useState } from "react";
import { CardComponent } from "./CardComponent";
import { useTourQuery } from "../../tour-api/tourQueryClient";

export const DashboardTour = () => {
  const {
    isSuccess: isSuccessGeneralInquiryCount,
    isLoading: isLoadingGeneralInquiryCount,
    isError: isErrorGeneralInquiryCount,
    error: errorGeneralInquiryCount,
    data: dataGeneralInquiryCount,
  } = useTourQuery("general_inquiry_count", `/dashboards/generalInquiryCount`);

  const {
    isSuccess: isSuccessTourInquiryCount,
    isLoading: isLoadingTourInquiryCount,
    isError: isErrorTourInquiryCount,
    error: errorTourInquiryCount,
    data: dataTourInquiryCount,
  } = useTourQuery("tour_inquiry_count", `/dashboards/tourInquiryCount`);

  const {
    isSuccess: isSuccessBookedPackageCount,
    isLoading: isLoadingBookedPackageCount,
    isError: isErrorBookedPackageCount,
    error: errorBookedPackageCount,
    data: dataBookedPackageCount,
  } = useTourQuery("booked_package_count", `/dashboards/bookedPackageCount`);

  console.log("dataGeneralInquiryCount", dataGeneralInquiryCount);
  console.log("dataTourInquiryCount", dataTourInquiryCount);
  console.log("dataBookedPackageCount", dataBookedPackageCount);

  let objGeneralInquiryTour = dataGeneralInquiryCount?.find(
    (o) => o.type == "TourPackage",
  );

  let objGeneralInquiryHajj = dataGeneralInquiryCount?.find(
    (o) => o.type == "HajjUmrah",
  );

  let objBookedPackageTour = dataBookedPackageCount?.find(
    (o) => o.type == "TourPackage",
  );

  let objBookedPackageHajj = dataBookedPackageCount?.find(
    (o) => o.type == "HajjUmrah",
  );

  let objTourInquiryTour = dataTourInquiryCount?.find(
    (o) => o.type == "TourPackage",
  );

  let objTourInquiryHajj = dataTourInquiryCount?.find(
    (o) => o.type == "HajjUmrah",
  );

  return (
    <div className="row">
      <div className="col-lg-4">
        <CardComponent
          name="General Inquiry"
          tourCount={objGeneralInquiryTour?.count ?? 0}
          hajjCount={objGeneralInquiryHajj?.count ?? 0}
        />
      </div>
      <div className="col-lg-4">
        <CardComponent
          name="Tour Package Inquiry"
          tourCount={objTourInquiryTour?.count ?? 0}
          hajjCount={objTourInquiryHajj?.count ?? 0}
        />
      </div>
      <div className="col-lg-4">
        <CardComponent
          name="Booked Package"
          tourCount={objBookedPackageTour?.count ?? 0}
          hajjCount={objBookedPackageHajj?.count ?? 0}
        />
      </div>
    </div>
  );
};
