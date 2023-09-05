import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../../helper/deleteConfirmation";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import mutationToaster from "../../../../utils/mutationToaster";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import PaymentMethodDraggableItem from "./PaymentMethodDraggableItem";

const PaymentMethodTable = ({
  allPaymentMethods,
  size,
  paymentMethodUpdateHandler,
  allPaymentMethodLoading,
  refetch,
  reset,
  setPaymentMethodId: setPaymentMethodIdfromParent,
}) => {
  const [paymentMethodId, setPaymentMethodId] = useState("");

  // organization Delete mutation
  const { mutate: paymentMethodDeleteMutate } = useMutation(
    () =>
      globalAxiosInstance.delete(
        `/api/PaymentMethod/Delete/${paymentMethodId}`,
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
      onError: handleOnErrorValidationMessage,
    },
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
      mutationToaster(
        globalAxiosInstance.post("/api/PaymentMethod/Reorder", payload),
      ),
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

    const targetIndex = allPaymentMethods?.data?.findIndex(
      (e) => e.id === over?.id,
    );
    const activeIndex = allPaymentMethods?.data?.findIndex(
      (e) => e.id === active?.id,
    );

    const payload = {
      reOrderList: allPaymentMethods?.data?.map((item, index) => {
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

        {allPaymentMethodLoading || reorderLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            <DndContext
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={allPaymentMethods?.data}
                strategy={verticalListSortingStrategy}
              >
                {allPaymentMethods?.data?.map((paymentMethod = {}, i) => (
                  <PaymentMethodDraggableItem
                    i={i}
                    key={i}
                    paymentMethod={paymentMethod}
                    paymentMethodUpdateHandler={paymentMethodUpdateHandler}
                    paymentMethodDeleteHandler={paymentMethodDeleteHandler}
                  />
                ))}
              </SortableContext>
            </DndContext>
          </tbody>
        )}
      </Table>
    </>
  );
};

export default PaymentMethodTable;
