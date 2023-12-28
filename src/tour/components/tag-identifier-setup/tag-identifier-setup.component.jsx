import React, { useState } from 'react';
import { useTourPost, useTourQuery } from '../../tour-api/tourQueryClient';
import { TransferTable } from '../common/transfer-table/transfer-table.component';

export const TagIdentifierSetup = () => {
  const [tagIdentifiers, setTagIdentifiers] = useState([]);
  const [selectedTagIdentifierId, setSelectedTagIdentifierId] = useState(null);

  const { data: dataLocations, isLoading: isFirstTableLoading } = useTourQuery(
    ['location-dropdown-data'],
    `/locations/locationDropdown`
  );

  const {
    data: dataTagSortedLocations,
    isSuccess: isTagSortedLocationsFetchSuccess,
    isLoading: isTagSortedLocationsLoading
  } = useTourQuery(
    ['location-tag-sort-data'],
    `/tagIdentifiers/locationTagSorts`,
    {
      select: (data) => Object.values(data)?.flatMap((val) => [...val]),
      onSuccess: (data) => {
        const identifiers = [];
        data?.forEach((locationTag) => {
          if (
            identifiers?.findIndex(
              (tag) => tag?.id === locationTag?.tagIdentifierId
            ) === -1
          ) {
            identifiers?.push({
              id: locationTag?.tagIdentifierId,
              name: locationTag?.tagIdentifierName
            });
          }
        });
        setTagIdentifiers(identifiers);
      }
    }
  );

  const { mutate, isLoading } = useTourPost(`/tagIdentifiers/locationTagSorts`);

  const handleSubmit = (resultList = []) => {
    // console.log(
    //   '📢[tag-identifier-setup.component.jsx:43]: resultList: ',
    //   resultList
    // );
    const payload = {
      tagIdentifierId: parseInt(selectedTagIdentifierId),
      sortOrderMappings: resultList?.map((item, idx) => ({
        locationId: item?.id,
        sortOrder: idx + 1
      }))
    };
    // console.log(
    //   '📢[tag-identifier-setup.component.jsx:51]: payload: ',
    //   payload
    // );
  };

  return (
    <div>
      <div className="card">
        <div className="card-body">
          <div className="row">
            <div className="col-lg-6">
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="tag-identifier">
                  Tag Identifier
                </label>
                <div className="col-lg-6">
                  <select
                    className="form-select"
                    id="tag-identifier"
                    onChange={(e) => {
                      setSelectedTagIdentifierId(e.currentTarget.value);
                    }}>
                    <option value={0} hidden>
                      Select one
                    </option>

                    {isTagSortedLocationsFetchSuccess &&
                      tagIdentifiers?.map((tagIdentifier) => (
                        <option
                          value={tagIdentifier?.id}
                          key={tagIdentifier?.id}>
                          {tagIdentifier?.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <TransferTable
        firstTableTitle="All Locations"
        firstTableData={dataLocations}
        isFirstTableLoading={isFirstTableLoading}
        secondTableTitle="Tag Sorted Locations"
        secondTableData={
          isTagSortedLocationsFetchSuccess
            ? dataTagSortedLocations?.filter(
                (locationTag) =>
                  locationTag?.tagIdentifierId ===
                  parseInt(selectedTagIdentifierId)
              )
            : []
        }
        isSecondTableLoading={isTagSortedLocationsLoading}
        onSubmit={handleSubmit}
      />
    </div>
  );
};
