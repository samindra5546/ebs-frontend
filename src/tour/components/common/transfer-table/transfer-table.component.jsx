import { createColumnHelper } from '@tanstack/react-table';
import React, { useState } from 'react';
import { useTourQuery } from '../../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../CustomTourTableClient';
import { DraggableTable } from './draggable-table.component';

export const TransferTable = () => {
  const [selectedTagIdentifierId, setSelectedTagIdentifierId] = useState(null);
  const [tagIdentifiers, setTagIdentifiers] = useState([]);

  const { data: dataLocations } = useTourQuery(
    ['location-dropdown-data'],
    `/locations/locationDropdown`
  );

  const {
    data: dataLocationTagSorts,
    isSuccess,
    isLoading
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
  // console.log(
  //   '📢[transfer-table.component.jsx:18]: dataLocationTagSorts: ',
  //   dataLocationTagSorts
  // );

  const columnHelper = createColumnHelper();

  const locationTableColumns = [
    columnHelper.accessor('id', {
      header: () => <span>Select</span>,
      cell: ({ row }) => {
        return (
          <div>
            <input
              defaultChecked={false}
              className="form-check-input align-bottom"
              role="switch"
              type="checkbox"
              onChange={(e) => {
                if (e?.currentTarget?.checked) {
                  // console.log(row.original?.id);
                }
              }}
            />
          </div>
        );
      }
    }),
    columnHelper.accessor('name', {
      header: () => <span>Location Name</span>
    })
  ];

  const handleDragEnd = ({ active, over }) => {
    if (active?.id === over?.id) {
      return;
    }

    // const targetIndex = topAirlinesData.findIndex((e) => e.id === over?.id);
    // const activeIndex = topAirlinesData.findIndex((e) => e.id === active?.id);

    // const payload = {
    //   reOrderList: topAirlinesData?.map((item, index) => {
    //     let priority = index + 1;

    //     if (index === activeIndex) {
    //       priority = targetIndex + 1;
    //     } else if (index >= targetIndex && index < activeIndex) {
    //       priority += 1;
    //     } else if (index > activeIndex && index <= targetIndex) {
    //       priority -= 1;
    //     }

    //     item.priority = priority;
    //     return item;
    //   })
    // };
  };

  return (
    <div className="card">
      <div className="card-body">
        <div className="row mb-3">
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

                  {isSuccess &&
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

        <div className="row mb-3">
          <div className="col-lg-5">
            <CustomTourTableClient
              columns={locationTableColumns}
              title="All Locations"
              data={dataLocations?.filter(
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
              showPagination={true}
            />
          </div>
          <div className="col-lg-2">{/* Buttons */}</div>
          <div className="col-lg-5">
            <DraggableTable
              items={
                isSuccess
                  ? dataLocationTagSorts?.filter(
                      (locationTag) =>
                        locationTag?.tagIdentifierId ===
                        parseInt(selectedTagIdentifierId)
                    )
                  : []
              }
              tableItemsLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
