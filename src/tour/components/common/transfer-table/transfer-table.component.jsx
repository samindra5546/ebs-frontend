import { createColumnHelper } from '@tanstack/react-table';
import React, { useEffect, useState } from 'react';
import { CustomTourTableClient } from '../CustomTourTableClient';
import { DraggableTable } from './draggable-table.component';

export const TransferTable = ({
  firstTableTitle = 'All Data',
  firstTableData = [],
  primaryListUniqueKey,
  secondTableTitle = 'Selected Data',
  secondTableData = [],
  secondaryListUniqueKey,
  isSecondTableLoading = true
}) => {
  const [primaryList, setPrimaryList] = useState([]);
  const [secondaryList, setSecondaryList] = useState([]);

  const columnHelper = createColumnHelper();

  const tableColumns = [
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

  useEffect(() => {
    if (firstTableData?.length > 0) {
      setPrimaryList(firstTableData);
    }
    if (secondTableData?.length > 0) {
      setSecondaryList(secondTableData);
    }
  }, [firstTableData, secondTableData]);

  return (
    <div className="card">
      <div className="card-body">
        <div className="row mb-3">
          <div className="col-lg-5">
            <CustomTourTableClient
              columns={tableColumns}
              title={firstTableTitle}
              data={primaryList?.filter((primaryItem) => {
                let isItemAlreadyChosen = false;
                secondaryList?.forEach((secondaryItem) => {
                  if (
                    primaryItem?.[primaryListUniqueKey] ===
                    secondaryItem?.[secondaryListUniqueKey]
                  ) {
                    isItemAlreadyChosen = true;
                  }
                });
                return isItemAlreadyChosen ? false : true;
              })}
              showPagination={true}
            />
          </div>
          <div className="col-lg-2">{/* Buttons */}</div>
          <div className="col-lg-5">
            <DraggableTable
              tableTitle={secondTableTitle}
              items={secondaryList}
              tableItemsLoading={isSecondTableLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
