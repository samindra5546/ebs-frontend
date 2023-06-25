import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import { useMutation } from "@tanstack/react-query";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import Swal from "sweetalert2";
import { DndContext, closestCenter } from "@dnd-kit/core";
import TopAirlinesDraggableItem from "./TopAirlinesDraggableItem";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import CustomLoader from "../../SharedLayouts/CustomLoader";

const TopAirlinesTable = ({
  topAirlinesData,
  topAirlinesLoading,
  topAirlineUpdateHandler,
  refetch,
}) => {
  const [topAirlineId, setTopAirlineId] = useState("");

  // Delete mutation
  const { mutate: airlineDeleteMutation, isLoading: airlineDeleteLoading } =
    useMutation(
      () =>
        globalAxiosInstance.delete(`/api/TopAirline/Delete/${topAirlineId}`),
      {
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response.data.message}`, "success");
          refetch();
        },
        onError: (errors) => {
          notifyError(errors.data.message);
        },
      }
    );

  const topAirlineDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setTopAirlineId(id);
          airlineDeleteMutation();
        }
      });
    }
  };

  const { mutate: reorderMutation, isLoading: reorderLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/TopAirline/Reorder", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetch();
      },
      onError: ({ response }) => {
        notifyError(response.data.message);
      },
    }
  );

  // on draggable handler
  const handleDragEnd = ({ active, over }) => {
    const payload = {
      reOrderList: topAirlinesData?.map((item, idx) => {
        const priority = idx + 1;

        if (item?.id === active.id) {
          return {
            id: over?.id,
            priority,
          };
        } else if (item?.id === over.id) {
          return {
            id: active.id,
            priority,
          };
        } else {
          return {
            id: item?.id,
            priority,
          };
        }
      }),
    };

    reorderMutation(payload);
  };

  return (
    <>
      {Boolean(topAirlinesLoading) ? (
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
              <th scope="col" className="text-center" style={{ width: "4%" }}>
                SL
              </th>
              <th scope="col" style={{ width: "10%" }}>
                Image
              </th>
              <th scope="col">Airlines Name</th>
              <th scope="col">Status</th>
              <th scope="col" className="text-center" style={{ width: "5%" }}>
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
                  items={topAirlinesData}
                  strategy={verticalListSortingStrategy}
                >
                  {topAirlinesData?.map((topAirline = {}, i) => (
                    <TopAirlinesDraggableItem
                      i={i}
                      key={i}
                      topAirline={topAirline}
                      topAirlineUpdateHandler={topAirlineUpdateHandler}
                      topAirlineDeleteHandler={topAirlineDeleteHandler}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            )}
          </tbody>
        </Table>
      )}
    </>
  );
};

export default TopAirlinesTable;
