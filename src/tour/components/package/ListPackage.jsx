import React, { Fragment, useEffect, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { PackageListColumns } from '../common/CustomTourTableColumns';
import TourPageTitle from '../common/TourPageTitle';

const ListPackage = () => {
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState();

  const { page, size, setPagination } = useUrlPagination();

  const { data, isLoading } = useTourQuery(
    ['package_list', hajjUmrahPackage, page, size],
    `/tourPackages?isHajjUmrah=${hajjUmrahPackage}`,
    {
      onSuccess: (data) => {
        const { content, ...rest } = data;
        setPagination(rest);
      },
      enabled: typeof hajjUmrahPackage === 'boolean'
    },
    {
      pageNumber: page,
      pageSize: size
    }
  );

  const handleHajjUmrahMode = (value) => {
    localStorage.setItem('__tour_package_filter_by_hajj__', value);
    setPagination({ pageNumber: 1 });
    setHajjUmrahPackage(value);
  };

  useEffect(() => {
    const isHajjMode = localStorage.getItem('__tour_package_filter_by_hajj__');
    setHajjUmrahPackage(!!JSON.parse(isHajjMode));
  }, []);

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
        motherMenu="Dashboard"
      />

      {/* <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <div className="mb-2 d-flex gap-3">
                <div className="d-flex align-items-center gap-2 user-select-none">
                  <input
                    id="tour"
                    type="radio"
                    name="isHajjOrUmrah"
                    onChange={() => handleHajjUmrahMood(false)}
                    checked={!hajjUmrahPackage}
                    style={{ height: '20px', width: '20px' }}
                  />
                  <label htmlFor="tour" role="button" className="mb-0">
                    <span style={{ fontSize: '18px' }}>Tour Package</span>
                  </label>
                </div>

                <div className="d-flex align-items-center gap-2 user-select-none">
                  <input
                    id="hajj"
                    type="radio"
                    name="isHajjOrUmrah"
                    onChange={() => handleHajjUmrahMood(true)}
                    checked={hajjUmrahPackage}
                    style={{ height: '20px', width: '20px' }}
                  />
                  <label htmlFor="hajj" role="button" className="mb-0">
                    <span style={{ fontSize: '18px' }}>Hajj Package</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> */}

      <CreateOrBackToList path="/package-list/create" title="Create" />

      <Tabs
        onSelect={(eventKey) => handleHajjUmrahMode(eventKey === 'hajj')}
        activeKey={hajjUmrahPackage ? 'hajj' : 'tour'}
        className="custom-tab border-0 ps-2">
        <Tab title="Tour Package" eventKey="tour"></Tab>
        <Tab title="Hajj Package" eventKey="hajj"></Tab>
      </Tabs>

      {!isLoading && (
        <CustomTourTableClient
          columns={PackageListColumns}
          data={data?.content || []}
          title="Package List"
          serverPagination
        />
      )}
    </Fragment>
  );
};

export default ListPackage;

