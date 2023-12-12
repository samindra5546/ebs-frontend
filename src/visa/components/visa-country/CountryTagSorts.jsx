import React, { useMemo } from 'react';

const CountryTagSorts = ({
  index,
  register,
  getValues,
  watch,
  tagIdentifierResponse,
  usedSortOrders,
  sortOrderItems,
  errors,
  handleTagSortDelete,
  appendSortTag,
  reset,
  setValue
}) => {
  const selectedTagIdentifier = watch(
    `countryTagSorts.${index}.tagIdentifierId`
  );
  const used = useMemo(() => {
    return usedSortOrders?.find(
      (item) => item.tagIdentifierId === parseInt(selectedTagIdentifier)
    );
  }, [selectedTagIdentifier, usedSortOrders]);
  console.log('🚀 ~ file: CountryTagSorts.jsx:25 ~ used ~ used:', used);

  const resetPosition = (index) => {
    setValue(`countryTagSorts.${index}.displayPosition`, '');
  };

  return (
    <div className="row  mb-4 mb-lg-3 mt-lg-1">
      <div className="row col-12 col-lg-11 mb-lg-0">
        <div className="form-group row col-lg-6">
          <label
            className="col-lg-5 col-form-label"
            htmlFor={`countryTagSorts.${index}.tagIdentifierId`}>
            Tag Identifier
          </label>
          <div className="col-lg-7">
            <select
              className="form-select"
              defaultValue=""
              {...register(`countryTagSorts.${index}.tagIdentifierId`)}
              onChange={() => resetPosition(index)}
              id={`countryTagSorts.${index}.tagIdentifierId`}>
              <option value="">--Select--</option>
              {tagIdentifierResponse?.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                  hidden={getValues(`countryTagSorts`)?.find(
                    (i) => i?.tagIdentifierId == item.id
                  )}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-group row col-lg-6">
          <label
            className="col-5 col-lg-4  offset-lg-1 offset-sm-0 col-form-label"
            htmlFor={`countryTagSorts.${index}.displayPosition`}>
            Sort Order
          </label>
          {usedSortOrders && (
            <div className="col-lg-7">
              <select
                className="form-select"
                defaultValue=""
                {...register(`countryTagSorts.${index}.displayPosition`)}
                id={`countryTagSorts.${index}.displayPosition`}>
                <option value="">--Select--</option>
                {sortOrderItems.map((item) => {
                  return (
                    <option
                      key={item}
                      value={item}
                      hidden={used?.usedSortOrder?.includes(item)}>
                      {item}
                    </option>
                  );
                })}
              </select>
              {errors && (
                <p className="text-danger m-0">
                  {errors.countryTagSorts?.[index]?.displayPosition?.message}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="col-lg-1 d-lg-flex justify-content-end mt-3 mt-lg-0">
        <button
          type="button"
          className="btn btn-lg btn-success shadow px-2 py-0"
          onClick={() =>
            appendSortTag({
              tagIdentifierId: '',
              displayPosition: ''
            })
          }>
          <i className="bi bi-plus-circle-fill"></i>
        </button>
        <button
          type="button"
          className="btn btn-lg btn-danger shadow px-2 py-0 ms-2"
          onClick={() => handleTagSortDelete(index)}>
          <i className="bi bi-trash-fill"></i>
        </button>
      </div>
    </div>
  );
};

export default CountryTagSorts;
