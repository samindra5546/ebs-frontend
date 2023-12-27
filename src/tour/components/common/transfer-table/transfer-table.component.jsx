import { createColumnHelper } from '@tanstack/react-table';
import React, { useEffect, useState } from 'react';
import { CustomTourTableClient } from '../CustomTourTableClient';
import { DraggableTable } from './draggable-table.component';
import { MainTable } from './main-table.component';

export const TransferTable = ({
  firstTableTitle = 'All Data',
  firstTableData = [],
  isFirstTableLoading = true,
  secondTableTitle = 'Selected Data',
  secondTableData = [],
  isSecondTableLoading = true
}) => {
  const [primaryList, setPrimaryList] = useState([]);
  const [secondaryList, setSecondaryList] = useState([]);

  useEffect(() => {
    if (firstTableData?.length > 0) {
      setPrimaryList(
        firstTableData?.map((item) => ({
          id: item?.id,
          name: item?.name,
          sortOrder: null,
          checked: false
        }))
      );
    }
    if (secondTableData?.length > 0) {
      setSecondaryList(
        secondTableData?.map((item) => ({
          id: item?.locationId,
          name: item?.locationName,
          sortOrder: item?.sortOrder,
          checked: false
        }))
      );
    }
  }, [firstTableData, secondTableData]);

  return (
    <div className="card">
      <div className="card-body">
        <div className="row mb-3">
          <div className="col-lg-5">
            <MainTable
              tableTitle={firstTableTitle}
              isFirstTableLoading={isFirstTableLoading}
              tableData={primaryList?.filter((primaryItem) => {
                let isItemAlreadyChosen = false;
                secondaryList?.forEach((secondaryItem) => {
                  if (primaryItem?.id === secondaryItem?.id) {
                    isItemAlreadyChosen = true;
                  }
                });
                return isItemAlreadyChosen ? false : true;
              })}
              setPrimaryList={setPrimaryList}
            />
          </div>
          <div className="col-lg-2 d-flex flex-column gap-2 align-items-center justify-content-center">
            <div className="text-center">
              <button
                onClick={() => {}}
                className="btn btn-primary shadow btn-sm sharp me-1">
                <i className="fa-solid fa-arrow-left"></i>
              </button>
            </div>
            <div className="text-center">
              <button
                onClick={() => {
                  setSecondaryList((prev) => [
                    ...prev,
                    ...primaryList.filter((primaryItem) => primaryItem?.checked)
                  ]);
                }}
                className="btn btn-primary shadow btn-sm sharp me-1">
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>
          </div>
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
