import React, { Fragment, useState } from 'react';
import { useLocation } from 'react-router-dom';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import TourPageTitle from '../common/TourPageTitle';
import BookedPackageTable from './BookedPackageTable';
import BookedPackageListComponent from './BookedPackageListComponent';

export const BookedPackageList = () => {
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useTourUrlPagination();
  let search = useLocation().search;
  let paramHajj = new URLSearchParams(search).get('isHajjUmrahPackage');

  if (paramHajj == null) {
    paramHajj = 'false';
  }
  const [isHajjUmrahPackage, setIsHajjUmrahPackage] = useState(paramHajj);

  //getting all Banners
  const {
    data: allBookedPackage = {},
    isLoading: allBookedPackageLoading,
    refetch : bookedPackageRefetch
  } = useTourQuery(
    ['booked_package_list' + isHajjUmrahPackage, page, size],
    `/tourBookings?pageNumber=${page}&pageSize=${size}&isHajjUmrahPackage=${isHajjUmrahPackage}`,
    {}
  );

  const handleRadioChange = (e) => {
    setIsHajjUmrahPackage(e.target.value);

    const url = new URL(window.location.href);
    url.searchParams.set('isHajjUmrahPackage', e.target.value);
    window.history.pushState({ path: url.href }, '', url.href);
  };
  console.log(allBookedPackage);
  return (
    <div>
      {/* <TourPageTitle
        activeMenu={`Booked Package List`}
        motherMenu="Dashboard"
        pageContent={`Booked Package List`}
      />
      <div className="d-flex justify-content-end"></div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Booked Package List</h4>
            </div>
            <div className="card-body" style={{ paddingTop: '10px' }}>
              <div className="mb-2">
                <input
                  id="tour"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value="false"
                  onChange={handleRadioChange}
                  checked={isHajjUmrahPackage === 'false'}
                  style={{ height: '20px', width: '20px' }}
                />
                <label htmlFor="tour" className="ms-2 me-3">
                  <span style={{ fontSize: '18px' }}>Tour Package</span>
                </label>

                <input
                  id="hajj"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value="true"
                  onChange={handleRadioChange}
                  checked={isHajjUmrahPackage === 'true'}
                  style={{ height: '20px', width: '20px' }}
                />
                <label htmlFor="hajj" className="ms-2">
                  <span style={{ fontSize: '18px' }}>Hajj Package</span>
                </label>
              </div>
              <BookedPackageTable
                allBookedPackage={allBookedPackage}
                allBookedPackageLoading={allBookedPackageLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div> */}

      <Fragment>
        <div>
          <BookedPackageListComponent
            allBookedPackage={allBookedPackage}
            allBookedPackageLoading={allBookedPackageLoading}
            refetch={bookedPackageRefetch}
          />
        </div>
      </Fragment>
    </div>
  );
};
