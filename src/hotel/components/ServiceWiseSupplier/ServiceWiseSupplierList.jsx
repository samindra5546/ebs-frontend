import React, { Fragment } from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import {
  CreateOrBackToList,
  DeleteAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';

export const ServiceWiseSupplierList = () => {
  const {
    data: serviceWiseSuppliersList,
    isLoading: serviceWiseSuppliersListLoading,
    refetch: serviceWiseSupplierListRefetch
  } = useGetQuery(['serviceWiseSuppliersList'], '/serviceWiseSuppliers', {
    onSuccess: (data) => {}
  });

  const serviceWiseSuppliersListAction = (row) => {
    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <DeleteAction
            title="Service Wise Suppliers"
            apiEndpoint={`/serviceWiseSuppliers`}
            id={row?.original?.id}
            refetch={serviceWiseSupplierListRefetch}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    {
      key: 'supplierCode',
      header: () => <span>Supplier Code</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'name',
      header: () => <span>Name</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'contactPerson',
      header: () => <span>Contact Person</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'phone',
      header: () => <span>Phone</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'email',
      header: () => <span>Email Address</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'address',
      header: () => <span>Address</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'countryName',
      header: () => <span>Country</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: ({ row }) => serviceWiseSuppliersListAction(row)
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Service Wise Supplier List'}
        motherMenu="Hotel Service"
        pageContent={'Service Wise Supplier List : Service Wise Supplier'}
      />

      <div className="d-flex justify-content-end gap-2 mb-4">
        <CreateOrBackToList path="/service-wise-supplier-setup" type="create" />
      </div>

      <CustomTable
        columns={columnData}
        data={serviceWiseSuppliersList}
        isLoading={serviceWiseSuppliersListLoading}
        title="Service Wise Supplier List"
      />
    </Fragment>
  );
};
