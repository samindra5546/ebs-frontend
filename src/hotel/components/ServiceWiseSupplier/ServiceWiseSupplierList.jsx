import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import { TableLoaderSkeleton } from '../../../tour/components/common/table';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';

const ServiceWiseSupplierList = () => {
  const navigate = useNavigate();

  const {
    data: serviceWiseSuppliersList,
    isLoading: serviceWiseSuppliersListLoading,
    refetch: roomViewListRefetch
  } = useGetQuery(['serviceWiseSuppliersList'], '/serviceWiseSuppliers', {
    onSuccess: (data) => {}
  });

  const roomViewListAction = (row) => {
    return serviceWiseSuppliersListLoading ? (
      <TableLoaderSkeleton roleDeleteLoading />
    ) : (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/service-wise-supplier-setup', {
                state: {
                  data: row?.original
                }
              });
            }}
          />

          <DeleteAction
            title="Room View"
            apiEndpoint={`/roomViews`}
            id={row?.original?.id}
            refetch={roomViewListRefetch}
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
    // {
    //   key: 'isActive',
    //   header: () => <span>Status</span>,
    //   cell: (props) => <ActiveInactive props={props} />
    // },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: ({ row }) => roomViewListAction(row)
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
        title="Service Wise Supplier List"
      />
    </Fragment>
  );
};

export default ServiceWiseSupplierList;
