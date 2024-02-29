import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightDelete from '../../../hooks/useFlightDelete';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';
import PaymentMethodDraggableItem from './PaymentMethodDraggableItem';
import useFlightCreate from '../../../hooks/useFlightCreate';

const PaymentMethodTable = ({
  data,
  size,
  dataLoading,
  refetch,
  reset,
  id,
  setId
}) => {
  const [paymentMethodId, setPaymentMethodId] = useState('');

  // Delete mutation
  const { mutate: paymentMethodDeleteMutate } = useFlightDelete({
    endpoint: '/api/PaymentMethod/Delete',
    enabled: !!paymentMethodId,
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();
      reset();
      setPaymentMethodId('');
      setId('');
    }
  });
  const paymentMethodDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPaymentMethodId(id);
          paymentMethodDeleteMutate(id);
        }
      });
    }
  };

  // POST Request
  const { mutate: reorderMutation, isLoading: reorderLoading } =
    useFlightCreate({
      endpoint: '/api/PaymentMethod/Reorder',
      onSuccess: () => {
        refetch();
      }
    });

  // on draggable handler
  const handleDragEnd = ({ active, over }) => {
    if (active?.id === over?.id) {
      return;
    }

    const targetIndex = data?.data?.findIndex((e) => e.id === over?.id);
    const activeIndex = data?.data?.findIndex((e) => e.id === active?.id);

    const payload = {
      reOrderList: data?.data?.map((item, index) => {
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
      })
    };

    reorderMutation(payload);
  };

  return (
    <>
      <Table
        responsive
        className="primary-table-bordered table-bordered table-container">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              Move
            </th>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              SL
            </th>
            <th scope="col" className="w-50">
              Name
            </th>
            <th scope="col" className="">
              Logo
            </th>
            <th scope="col" className="">
              Payment Gateway Channel
            </th>
            <th scope="col" className="">
              Payment Gateway Card Type
            </th>
            <th scope="col" className="">
              Gateway Charge Rate
            </th>
            <th scope="col" className="">
              Priority
            </th>
            <th scope="col" className="">
              Applicable For B2C
            </th>
            <th scope="col" className="">
              Is Cash
            </th>
            <th scope="col" className="">
              Is Bank
            </th>
            <th scope="col" className="">
              Status
            </th>
            <th
              scope="col"
              className="text-center sticky-col-right"
              style={{ width: '5%' }}>
              Action
            </th>
          </tr>
        </thead>

        {dataLoading || reorderLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            <DndContext
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}>
              <SortableContext
                items={data?.data ?? []}
                strategy={verticalListSortingStrategy}>
                {data?.data?.map((paymentMethod = {}, i) => (
                  <PaymentMethodDraggableItem
                    i={i}
                    key={i}
                    paymentMethod={paymentMethod}
                    paymentMethodUpdateHandler={setId}
                    paymentMethodDeleteHandler={paymentMethodDeleteHandler}
                    paymentMethodIdFromParent={id}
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
