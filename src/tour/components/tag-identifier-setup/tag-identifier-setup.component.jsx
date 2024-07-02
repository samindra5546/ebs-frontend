import React, { useEffect, useState } from 'react';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { TransferTable } from '../common/transfer-table/transfer-table.component';
import TourPageTitle from '../common/TourPageTitle';

export const TagIdentifierSetup = () => {
  const [tagIdentifiers, setTagIdentifiers] = useState([]);
  const [selectedTagIdentifierId, setSelectedTagIdentifierId] = useState(null);
  const [secondaryList, setSecondaryList] = useState([]);

  const { data: dataLocations, isLoading: isFirstTableLoading } = useGetQuery(
    ['location-dropdown-data'],
    `/packageTags/locations`
  );

  const {
    data: dataTagSortedLocations,
    isSuccess: isTagSortedLocationsFetchSuccess,
    isLoading: isTagSortedLocationsLoading,
    refetch
  } = useGetQuery(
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

  const { mutate, isLoading } = usePostMutation(
    `/tagIdentifiers/locationTagSorts`,
    {
      onSuccess: refetch
    }
  );

  const handleSubmit = (resultList = []) => {
    const payload = {
      tagIdentifierId: parseInt(selectedTagIdentifierId),
      sortOrderMappings: resultList?.map((item, idx) => ({
        locationId: item?.id,
        sortOrder: idx + 1
      }))
    };
    mutate(payload);
  };

  useEffect(() => {
    if (selectedTagIdentifierId && dataTagSortedLocations) {
      setSecondaryList(
        dataTagSortedLocations
          ?.filter(
            (locationTag) =>
              locationTag?.tagIdentifierId === parseInt(selectedTagIdentifierId)
          )
          ?.filter((location) => location?.locationId)
      );
    }
  }, [selectedTagIdentifierId]);

  return (
    <div>
      <PageTitle
        activeMenu={`Tag Identifier / Tag Identifier Setup`}
        motherMenu="Tag Identifier"
      />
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
        secondTableData={secondaryList}
        isSecondTableLoading={isTagSortedLocationsLoading}
        onSubmit={handleSubmit}
        submitLoading={isLoading}
        submitValid={!!selectedTagIdentifierId}
      />
    </div>
  );
};
