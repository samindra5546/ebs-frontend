import React from 'react';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { CardComponent } from './CardComponent';

export const DashboardTour = () => {
  const {
    isSuccess: isSuccessDashboard,
    isLoading: isLoadingDashboard,
    isError: isErrorDashboard,
    error: errorDashboard,
    data: dataDashboard
  } = useTourQuery('dashboard', `/dashboards`);

  // console.log('dataDashboard', dataDashboard)

  const CardTitle = {
    generalInquiry: {
      name: 'General Inquiry',
      tourLink: { url: '/general-inquiry', isActive: true },
      hajjLink: { url: '/general-inquiry', isActive: false }
    },
    tourInquiry: {
      name: 'Tour Package Inquiry',
      tourLink: {
        url: '/tour-package-inquiry?isHajjUmrahPackage=false',
        isActive: true
      },
      hajjLink: {
        url: '/tour-package-inquiry?isHajjUmrahPackage=true',
        isActive: true
      }
    },
    bookedPackage: {
      name: 'Booked Package',
      tourLink: {
        url: '/booked-package?isHajjUmrahPackage=false',
        isActive: true
      },
      hajjLink: {
        url: '/booked-package?isHajjUmrahPackage=true',
        isActive: true
      }
    }
  };

  return (
    <div className="row">
      {dataDashboard &&
        Object.entries(dataDashboard).map(([key, item]) => (
          <div className="col-lg-4" key={key}>
            <CardComponent
              name={CardTitle[key].name}
              tourCount={
                item
                  ?.filter((o) => o?.type == 'TourPackage')
                  .map((f) => f?.count)[0] ?? 0
              }
              hajjCount={
                item
                  ?.filter((o) => o?.type == 'HajjUmrah')
                  .map((f) => f?.count)[0] ?? 0
              }
              tourLink={CardTitle[key].tourLink}
              hajjLink={CardTitle[key].hajjLink}
            />
          </div>
        ))}
    </div>
  );
};
