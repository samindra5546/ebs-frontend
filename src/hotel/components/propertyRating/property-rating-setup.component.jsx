import React, { useState } from 'react';
import RatingFormBody from './property-rating-form-body.component';
import GuestReviewFormBody from './guest-review-form-body.component';
import { useForm } from 'react-hook-form';
import { useGetQuery } from '../../../shared/api/Mutations';
import { CustomSelect } from '../../../shared/hook-form-components';
import PageTitle from '../../../shared/components/Pagetitle';

const PropertyRatingSetup = () => {
  const [activeTab, setActiveTab] = useState('rating');
  const [propertyId, setPropertyId] = useState('');

  const { data: propertyDropdown } = useGetQuery(
    ['property-dropdown'],
    `/property/dropdown`,
    {
      select: (data) =>
        data?.map((propertyDropdown) => ({
          id: propertyDropdown.id,
          name: propertyDropdown?.name
        }))
    }
  );

  const { control } = useForm({
    mode: 'all'
  });

  return (
    <div>
      <PageTitle motherMenu="Hotel" activeMenu="Property Rating" />

      <div>
        <div className="my-4">
          <h4 className="fs-2">Property Rating</h4>
        </div>

        {/* Search Info Section */}
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Search Info</h4>
          </div>
          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-lg-8">
                  <CustomSelect
                    name="propertyId"
                    options={propertyDropdown}
                    label="Property"
                    placeholder="Select property"
                    isRequired
                    handleChange={(e) =>
                      setPropertyId(parseInt(e.target.value))
                    }
                    control={control}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex mb-4" style={{ width: 'fit-content' }}>
          <div
            role="button"
            onClick={() => {
              setActiveTab('rating');
            }}
            className={`user-select-none px-3 py-2 border-bottom ${
              activeTab === 'rating'
                ? 'fw-bold border-primary border-4'
                : 'border-light border-2'
            }`}>
            Rating
          </div>
          <div
            role="button"
            onClick={() => {
              setActiveTab('guest-review');
            }}
            className={`user-select-none px-3 py-2 border-bottom border-2 ${
              activeTab === 'guest-review'
                ? 'fw-bold border-primary border-4'
                : 'border-light border-2'
            }`}>
            Guest Review
          </div>
        </div>
      </div>

      {activeTab === 'rating' ? (
        <RatingFormBody propertyId={propertyId} />
      ) : (
        <GuestReviewFormBody propertyId={propertyId} />
      )}
    </div>
  );
};

export default PropertyRatingSetup;
