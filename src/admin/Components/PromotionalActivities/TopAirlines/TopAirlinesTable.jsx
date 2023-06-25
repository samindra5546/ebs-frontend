import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import { useMutation } from "@tanstack/react-query";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError } from "../../SharedLayouts/Toaster";
import Swal from "sweetalert2";
import { DndContext, closestCenter } from "@dnd-kit/core";
import TopAirlinesDraggableItem from "./TopAirlinesDraggableItem";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

const TopAirlinesTable = ({
  topAirlinesData,
  topAirlinesLoading,
  topAirlineUpdateHandler,
  refetch,
}) => {
  const [topAirlineId, setTopAirlineId] = useState("");
  const [topAirlinesSortingData, setTopAirlinesSortingData] = useState(
    topAirlinesData ?? []
  );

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
  // on draggable handler
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!active.id !== over.id) {
      const oldIndex = topAirlinesSortingData?.findIndex(
        (topAirline) => topAirline.id === active.id
      );
      const newIndex = topAirlinesSortingData?.findIndex(
        (topAirline) => topAirline.id === over.id
      );
      return setTopAirlinesSortingData((topAirlinesSortingData) =>
        arrayMove(topAirlinesSortingData, oldIndex, newIndex)
      );
    }
  };

  return (
    <>
      {Boolean(topAirlinesLoading) ? (
        <div className="loader-indicator d-flex justify-content-center align-items-center">
          <Loader />
        </div>
      ) : (
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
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
              <SortableContext
                items={topAirlinesSortingData}
                strategy={verticalListSortingStrategy}
              >
                {topAirlinesSortingData?.map((topAirline = {}, i) => (
                  <TopAirlinesDraggableItem
                    i={i}
                    key={i}
                    topAirline={topAirline}
                    topAirlineUpdateHandler={topAirlineUpdateHandler}
                    topAirlineDeleteHandler={topAirlineDeleteHandler}
                  />
                ))}
              </SortableContext>
            </tbody>
          </Table>
        </DndContext>
      )}
    </>
  );
};

export default TopAirlinesTable;
