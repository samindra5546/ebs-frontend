import { DndContext, closestCenter } from "@dnd-kit/core";
import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../../helper/deleteConfirmation";
import Loader from "../../SharedLayouts/Loader";

import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import mutationToaster from "../../../../utils/mutationToaster";
import CustomLoader from "../../SharedLayouts/CustomLoader";
import BannerDraggableItem from "./BannerDraggableItem";

const BannersTable = ({
  bannerData,
  bannerDataLoading,
  bannerUpdateHandler,
  refetch,
  reset,
  setBannerId: setBannerIdFromParent,
}) => {
  const [bannerId, setBannerId] = useState("");

  // Delete mutation
  const { mutate: bannerDeleteMutation, isLoading: bannerDeleteLoading } =
    useMutation(
      () => globalAxiosInstance.delete(`/api/Banner/Delete/${bannerId}`),
      {
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response.data.message}`, "success");
          refetch();
          reset();
          setBannerIdFromParent("");
        },
        onError: handleOnErrorValidationMessage,
      },
    );

  const bannerDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setBannerId(id);
          bannerDeleteMutation();
        }
      });
    }
  };

  const { mutate: reorderMutation, isLoading: reorderLoading } = useMutation(
    (payload) =>
      mutationToaster(globalAxiosInstance.post("/api/Banner/Reorder", payload)),
    {
      onSuccess: () => {
        refetch();
      },
    },
  );

  // on draggable handler
  const handleDragEnd = ({ active, over }) => {
    if (active?.id === over?.id) {
      return;
    }

    const targetIndex = bannerData?.findIndex((e) => e.id === over?.id);
    const activeIndex = bannerData?.findIndex((e) => e.id === active?.id);

    const payload = {
      reOrderList: bannerData?.map((item, index) => {
        let priority = index + 1;

        if (index === activeIndex) {
          priority = targetIndex + 1;
        } else if (index >= targetIndex && index < activeIndex) {
          priority += 1;
        } else if (index > activeIndex && index <= targetIndex) {
          priority -= 1;
        }

        item.priority = priority;
        return item;
      }),
    };

    reorderMutation(payload);
  };

  return (
    <div className="table-container">
      {Boolean(bannerDataLoading) ? (
        <div className="loader-indicator d-flex justify-content-center align-items-center">
          <Loader />
        </div>
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: "3%" }}>
                Move
              </th>
              <th
                scope="col"
                className="text-center sticky-col-left"
                style={{ width: "4%" }}
              >
                SL
              </th>
              <th scope="col" style={{ width: "10%" }}>
                Image
              </th>
              <th scope="col">Name</th>
              <th scope="col">Action</th>
              <th scope="col" style={{ width: "10%" }}>
                Status
              </th>
              <th
                scope="col"
                className="text-center sticky-col-right"
                style={{ width: "5%" }}
              >
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {reorderLoading ? (
              <CustomLoader />
            ) : (
              <DndContext
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={bannerData}
                  strategy={verticalListSortingStrategy}
                >
                  {bannerData?.map((bannerItem = {}, i) => (
                    <BannerDraggableItem
                      i={i}
                      key={i}
                      bannerItem={bannerItem}
                      bannerUpdateHandler={bannerUpdateHandler}
                      bannerDeleteHandler={bannerDeleteHandler}
                      bannerDeleteLoading={bannerDeleteLoading}
                      bannerId={bannerId}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            )}
          </tbody>
        </Table>
      )}
    </div>
  );
};

export default BannersTable;
