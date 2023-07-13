import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import Swal from "sweetalert2";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import PaymentMethodDraggableItem from "./PaymentMethodDraggableItem";
import CustomLoader from "../../SharedLayouts/CustomLoader";

const PaymentMethodTable = ({
  allPaymentMethods,
  page,
  setPage,
  size,
  setSize,
  paymentMethodUpdateHandler,
  allPaymentMethodLoading,
  refetch,
  reset,
  setPaymentMethodId: setPaymentMethodIdfromParent,
}) => {
  const [paymentMethodId, setPaymentMethodId] = useState("");

  // organization Delete mutation
  const {
    mutate: paymentMethodDeleteMutate,
    isLoading: paymentMethodDeleteLoading,
  } = useMutation(
    () =>
      globalAxiosInstance.delete(
        `/api/PaymentMethod/Delete/${paymentMethodId}`
      ),

    {
      enabled: !!paymentMethodId,
      onSuccess: (response) => {
        Swal.fire("Deleted!", `${response.data.message}`, "success");
        refetch();
        reset();
        setPaymentMethodId("");
        setPaymentMethodIdfromParent("");
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );
  const paymentMethodDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPaymentMethodId(id);
          paymentMethodDeleteMutate();
        }
      });
    }
  };

  const { mutate: reorderMutation, isLoading: reorderLoading } = useMutation(
    (payload) =>
      globalAxiosInstance.post("/api/PaymentMethod/Reorder", payload),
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
      reOrderList: allPaymentMethods?.data?.data?.map((item, idx) => {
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
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              Move
            </th>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col" className="w-50">
              Name
            </th>
            <th scope="col" className="">
              Logo
            </th>
            <th scope="col" className="">
              Channel
            </th>
            <th scope="col" className="">
              Priority
            </th>
            <th scope="col" className="">
              IsCard
            </th>
            <th scope="col" className="">
              Status
            </th>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>

        {allPaymentMethodLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {reorderLoading ? (
              <CustomLoader />
            ) : (
              <DndContext
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={allPaymentMethods?.data?.data}
                  strategy={verticalListSortingStrategy}
                >
                  {allPaymentMethods.data?.data?.map(
                    (paymentMethod = {}, i) => (
                      <PaymentMethodDraggableItem
                        i={i}
                        key={i}
                        paymentMethod={paymentMethod}
                        paymentMethodUpdateHandler={paymentMethodUpdateHandler}
                        paymentMethodDeleteHandler={paymentMethodDeleteHandler}
                      />
                    )
                  )}
                </SortableContext>
              </DndContext>
            )}
          </tbody>
        )}
      </Table>
    </>
  );
};

export default PaymentMethodTable;
