import React, { useState } from 'react';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { RatingFormBody } from './property-rating-form-body.component';
import { GuestReviewFormBody } from './guest-review-form-body.component';
import { useHotelQuery } from '../../api/hotelQueryClient';
import { useForm } from 'react-hook-form';
import { AppSelectControlled } from '../../../tour/components/common/app-select-controlled.component';

export const PropertyRatingSetup = () => {
  const [activeTab, setActiveTab] = useState('rating');
  const [propertyId, setPropertyId] = useState('');

  const { data: propertyDropdown } = useHotelQuery(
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
      <TourPageTitle motherMenu="Hotel" activeMenu="Property Rating" />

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
                  <AppSelectControlled
                    items={propertyDropdown}
                    name="propertyId"
                    label="Property"
                    placeholder="Select property"
                    isRequired
                    onChange={(e) => setPropertyId(parseInt(e.target.value))}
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
