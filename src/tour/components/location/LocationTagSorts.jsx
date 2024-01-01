import React from 'react';

const LocationTagSorts = ({
  tagIdentifierResponse,
  locationTagSorts
}) => {
  return (
    <div className="row mb-4 mb-lg-3 mt-lg-1">
      {locationTagSorts.map(tagSort => (
        <div className="row col-lg-12 mt-2 mb-2">
          <div className="form-group row col-lg-6">
            <label className="col-lg-4 col-form-label">
              Tag Identifier
            </label>
            <div className="col-lg-7">
              {tagIdentifierResponse?.map(tag => (tag.id === tagSort.tagIdentifierId) && (
                <input
                  disabled
                  type='text'
                  className='form-control'
                  value={tag?.name}
                />
              ))}
            </div>
          </div>
          <div className="form-group row col-lg-6">
            <label
              className="col-5 col-lg-4 offset-lg-1 offset-sm-0 col-form-label">
              Sort Order
            </label>
            <div className="col-lg-7">
              <input
                disabled
                type='text'
                className='form-control'
                value={tagSort?.sortOrder}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LocationTagSorts;
