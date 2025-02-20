import React, { Fragment } from 'react';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import { useGetQuery } from '../../../shared/api/Mutations';
import { DeleteAction } from '../../../shared/components/table/CustomTableActions';
import { CustomTable } from '../../../shared/components/table/CustomTable';

export const PropertySupplierListComponent = ({
  isSaveSuccess,
  setIsSaveSuccess
}) => {
  const { data, isLoading, refetch } = useGetQuery(
    ['property-supplier-list' + isSaveSuccess],
    `/supplier/getAll`,
    {
      onSuccess: () => {
        setIsSaveSuccess(false);
      }
    }
  );

  const propertySupplierActionFn = (tableInstance) => {
    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <DeleteAction
            title="Property Supplier"
            apiEndpoint={`/supplier`}
            id={tableInstance?.row?.original?.propertySupplierId}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    {
      key: 'supplierCode',
      header: () => <span>Supplier Code</span>
    },
    { key: 'supplierName', header: () => <span>Supplier Name</span> },
    { key: 'contactPerson', header: () => <span>Contact Person</span> },
    { key: 'phone', header: () => <span>Phone</span> },
    { key: 'email', header: () => <span>Email Address</span> },
    { key: 'address', header: () => <span>Address</span> },
    { key: 'countryName', header: () => <span>Country</span> },
    {
      key: 'status',
      header: () => <span>Status</span>,
      cell: (props) => {
        const status = props.getValue() === 'true' || props.getValue() === true;
        return (
          <>
            {status ? (
              <div className="d-flex align-items-center">
                <i className="fa fa-circle text-success me-1"></i> Active
              </div>
            ) : (
              <div className="d-flex align-items-center">
                <i className="fa fa-circle text-danger me-1"></i> Inactive
              </div>
            )}
          </>
        );
      }
    },
    {
      key: 'propertySupplierId',
      header: () => <span>Action</span>,
      cell: propertySupplierActionFn
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <CustomTable
        isLoading={isLoading}
        columns={columnData}
        data={data}
        title="Property Wise Supplier List"
      />
    </Fragment>
  );
};

