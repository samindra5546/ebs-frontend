import React, { Fragment, useState } from 'react';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { PackageListColumns } from '../common/CustomTourTableColumns';
import TourPageTitle from '../common/TourPageTitle';
import { CreateOrBackToList } from '../common/CustomTourTableActions';

const ListPackage = () => {
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(false);

  const { data, isLoading } = useTourQuery(
    ['package_list', hajjUmrahPackage],
    `/tourPackages?isHajjUmrah=${hajjUmrahPackage}`
  );

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
        motherMenu="Dashboard"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <div className="mb-2 d-flex gap-3">
                <div className="d-flex align-items-center gap-2 user-select-none">
                  <input
                    id="tour"
                    type="radio"
                    name="isHajjOrUmrah"
                    onChange={() => setHajjUmrahPackage(false)}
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
                    onChange={() => setHajjUmrahPackage(true)}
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
      </div>

      <CreateOrBackToList path="/package-list/create" title="Create" />

      {!isLoading && (
        <CustomTourTableClient
          columns={PackageListColumns}
          data={data || []}
          title="Package List"
        />
      )}
    </Fragment>
  );
};

export default ListPackage;
