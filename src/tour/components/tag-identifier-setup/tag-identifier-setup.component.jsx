import React, { useState } from 'react';
import { TransferTable } from '../common/transfer-table/transfer-table.component';
import { useTourQuery } from '../../tour-api/tourQueryClient';

export const TagIdentifierSetup = () => {
  const [selectedTagIdentifierId, setSelectedTagIdentifierId] = useState(null);
  const [tagIdentifiers, setTagIdentifiers] = useState([]);

  const { data: dataLocations } = useTourQuery(
    ['location-dropdown-data'],
    `/locations/locationDropdown`
  );

  const {
    data: dataLocationTagSorts,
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
              (tag) => tag?.tagIdentifierId === locationTag?.tagIdentifierId
            ) === -1
          ) {
            identifiers?.push({
              tagIdentifierName: locationTag?.tagIdentifierName,
              tagIdentifierId: locationTag?.tagIdentifierId
            });
          }
        });
        setTagIdentifiers(identifiers);
      }
    }
  );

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
                      tagIdentifiers?.map((tag) => (
                        <option
                          value={tag?.tagIdentifierId}
                          key={tag?.tagIdentifierId}>
                          {tag?.tagIdentifierName}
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
        primaryList={dataLocations?.filter(
          (location) =>
            dataLocationTagSorts
              ?.filter(
                (locationTag) =>
                  locationTag?.tagIdentifierId ===
                  parseInt(selectedTagIdentifierId)
              )
              ?.findIndex(
                (locationTag) => locationTag?.locationId === location?.id
              ) === -1
        )}
        secondaryList={
          isTagSortedLocationsFetchSuccess
            ? dataLocationTagSorts?.filter(
                (locationTag) =>
                  locationTag?.tagIdentifierId ===
                  parseInt(selectedTagIdentifierId)
              )
            : []
        }
        isSecondaryListLoading={isTagSortedLocationsLoading}
      />
    </div>
  );
};
