import React, { useEffect, useState } from 'react';
import { DraggableTable } from './draggable-table.component';
import { MainTable } from './main-table.component';
import CustomSubmit from '../../../../shared/hook-form-components/CustomSubmitComponent';

export const TransferTable = ({
  firstTableTitle = 'All Data',
  firstTableData = [],
  isFirstTableLoading = true,
  secondTableTitle = 'Selected Data',
  secondTableData = [],
  isSecondTableLoading = true,
  onSubmit = () => {},
  submitLoading = false,
  submitValid = true
}) => {
  const [primaryList, setPrimaryList] = useState([]);
  const [secondaryList, setSecondaryList] = useState([]);
  const [firstTableCheckedItems, setFirstTableCheckedItems] = useState([]);
  const [secondTableCheckedItems, setSecondTableCheckedItems] = useState([]);

  const [reRenderFirstTable, setReRenderFirstTable] = useState(true);

  useEffect(() => {
    if (Array.isArray(firstTableData)) {
      setPrimaryList(
        firstTableData?.map((item) => ({
          id: item?.id,
          name: item?.name
        }))
      );
    }
    if (Array.isArray(secondTableData)) {
      setSecondaryList(
        secondTableData?.map((item) => ({
          id: item?.locationId,
          name: item?.locationName
        }))
      );
      setFirstTableCheckedItems([]);
      setSecondTableCheckedItems([]);
    }
  }, [firstTableData, secondTableData]);

  useEffect(() => {
    setPrimaryList(
      firstTableData
        ?.filter((item) => {
          let isItemAlreadyChosen = false;
          secondaryList?.forEach((secondaryItem) => {
            if (item?.id === secondaryItem?.id) {
              isItemAlreadyChosen = true;
            }
          });
          return isItemAlreadyChosen ? false : true;
        })
        ?.map((primaryItem) => ({
          id: primaryItem?.id,
          name: primaryItem?.name,
          sortOrder: null
        }))
    );
    setReRenderFirstTable((prev) => !prev);
  }, [secondaryList]);

  return (
    <div className="card">
      <div className="card-body">
        <div className="row mb-3">
          <div className="col-lg-5">
            <MainTable
              key={reRenderFirstTable}
              tableTitle={firstTableTitle}
              isFirstTableLoading={isFirstTableLoading}
              tableData={primaryList}
              firstTableCheckedItems={firstTableCheckedItems}
              setFirstTableCheckedItems={setFirstTableCheckedItems}
            />
          </div>
          <div className="col-lg-2 d-flex flex-column gap-2 align-items-center justify-content-center">
            <div className="text-center">
              <button
                onClick={() => {
                  setSecondaryList((prev) => [
                    ...prev,
                    ...primaryList.filter(
                      (primaryItem) =>
                        firstTableCheckedItems?.findIndex(
                          (itemId) => itemId === primaryItem?.id
                        ) !== -1
                    )
                  ]);
                  setSecondTableCheckedItems(firstTableCheckedItems);
                  setFirstTableCheckedItems([]);
                }}
                className="btn btn-primary shadow btn-sm sharp me-1"
                disabled={firstTableCheckedItems?.length <= 0}>
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>
            <div className="text-center">
              <button
                onClick={() => {
                  setSecondaryList((prev) => [
                    ...prev.filter(
                      (secondaryItem) =>
                        secondTableCheckedItems?.findIndex(
                          (itemId) => itemId === secondaryItem?.id
                        ) === -1
                    )
                  ]);
                  setFirstTableCheckedItems(secondTableCheckedItems);
                  setSecondTableCheckedItems([]);
                }}
                className="btn btn-primary shadow btn-sm sharp me-1"
                disabled={secondTableCheckedItems?.length <= 0}>
                <i className="fa-solid fa-arrow-left"></i>
              </button>
            </div>
          </div>
          <div className="col-lg-5">
            <DraggableTable
              tableTitle={secondTableTitle}
              items={secondaryList}
              setSecondaryList={setSecondaryList}
              tableItemsLoading={isSecondTableLoading}
              secondTableCheckedItems={secondTableCheckedItems}
              setSecondTableCheckedItems={setSecondTableCheckedItems}
            />
          </div>
        </div>
        <div className="d-flex justify-content-center">
          <CustomSubmit
            disableButton={!submitValid}
            isLoading={submitLoading}
            isSubmitOnly
            onSubmit={() => {
              onSubmit(secondaryList);
            }}
          />
        </div>
      </div>
    </div>
  );
};
