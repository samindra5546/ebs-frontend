import React, { useMemo } from 'react'

const LocationTagSorts = (
	{
		index,
		register,
		getValues,
		watch,
		tagIdentifierResponse,
		usedSortOrders,
		sortOrderItems,
		errors,
		handleTagSortDelete,
		appendSortTag
	}
) => {
	const selectedTagIdentifier = watch(`locationTagSorts.${index}.tagIdentifierId`)
	const used = useMemo(() => {
		return usedSortOrders?.find((item) => item.tagIdentifierId === parseInt(selectedTagIdentifier))
	}, [selectedTagIdentifier, usedSortOrders]);

  return (
    <div className="row mb-4">
      <div className="row col-lg-10 mb-lg-0">
        <div className="form-group row col-lg-6">
          <label
            className="col-lg-5 col-form-label"
            htmlFor={`locationTagSorts.${index}.tagIdentifierId`}>
            Tag Identifier
          </label>
          <div className="col-lg-7" style={{ paddingLeft: '7px' }}>
            <select
              className="form-select"
              defaultValue=""
              {...register(`locationTagSorts.${index}.tagIdentifierId`)}>
              <option value="">--Select--</option>
              {tagIdentifierResponse?.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                  hidden={getValues(`locationTagSorts`)?.find(
                    (i) => i?.tagIdentifierId == item.id
                  )}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group row col-lg-5 offset-lg-1">
          <label
            className="col-lg-4 offset-lg-1 offset-sm-0 col-form-label"
            htmlFor={`locationTagSorts.${index}.sortOrder`}>
            Sort Order
          </label>
          {usedSortOrders && (
            <div className="col-lg-7" style={{ paddingLeft: '7px' }}>
              <select
                className="form-select"
                defaultValue=""
                {...register(`locationTagSorts.${index}.sortOrder`)}>
                <option value="">--Select--</option>
                {sortOrderItems.map((item) => {
                  return (
                    <option
                      key={item}
                      value={item}
                      hidden={used?.sortOrders?.includes(item)}>
                      {item}
                    </option>
                  );
                })}
              </select>
              {errors && (
                <p className="text-danger m-0">
                  {errors.locationTagSorts?.[index]?.sortOrder?.message}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="col-lg-1 d-flex offset-lg-1 mt-3 mt-lg-0">
        <button
          type="button"
          className="btn btn-lg btn-success shadow px-2 py-0"
          onClick={() =>
            appendSortTag({
              tagIdentifierId: '',
              sortOrder: ''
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

export default LocationTagSorts;