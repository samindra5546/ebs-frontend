import React from 'react';

const LocationTagSorts = ({
  index,
  register,
  tagIdentifierResponse,
  locationTagSorts
}) => {
  return (
    <div className="row mb-4 mb-lg-3 mt-lg-1">
      <div className="row col-lg-12 mb-lg-0">
        <div className="form-group row col-lg-6">
          <label
            className="col-lg-4 col-form-label"
            htmlFor={`locationTagSorts.${index}.tagIdentifierId`}>
            Tag Identifier
          </label>
          <div className="col-lg-7">
            <select
              disabled
              className="form-select"
              defaultValue=""
              {...register(`locationTagSorts.${index}.tagIdentifierId`)}>
              <option value="" hidden>
                --Select--
              </option>
              {tagIdentifierResponse?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-group row col-lg-6">
          <label
            className="col-5 col-lg-4  offset-lg-1 offset-sm-0 col-form-label"
            htmlFor={`locationTagSorts.${index}.sortOrder`}>
            Sort Order
          </label>
          {locationTagSorts && (
            <div className="col-lg-7">
              <select
                disabled
                className="form-select disabled"
                defaultValue=""
                {...register(`locationTagSorts.${index}.sortOrder`)}>
                <option value="" hidden>
                  --Select--
                </option>
                <option
                  key={locationTagSorts?.[index]?.sortOrder}
                  value={locationTagSorts?.[index]?.sortOrder}>
                  {locationTagSorts?.[index]?.sortOrder}
                </option>
              </select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationTagSorts;
