import React, { Fragment } from 'react';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import { useGetQuery } from '../../../shared/api/Mutations';
import { DeleteAction } from '../../../shared/components/table/CustomTableActions';
import { CustomTable } from '../../../shared/components/table/CustomTable';

export const VisaSupplierListComponent = ({
  isSaveSuccess,
  setIsSaveSuccess
}) => {
  const { data, isLoading, refetch } = useGetQuery(
    ['visa-supplier-list' + isSaveSuccess],
    `/visaSuppliers/getAll`,
    {
      onSuccess: () => {
        setIsSaveSuccess(false);
      }
    }
  );

  const visaSupplierActionFn = (tableInstance) => {
    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <DeleteAction
            title="Visa Supplier"
            apiEndpoint={`/visaSuppliers`}
            id={tableInstance?.row?.original?.visaSupplierId}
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
    // { key: 'supplierName', header: () => <span>Supplier Name</span> },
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
      key: 'visaSupplierId',
      header: () => <span>Action</span>,
      cell: visaSupplierActionFn
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <CustomTable
        isLoading={isLoading}
        columns={columnData}
        data={data}
        title="Service Wise Supplier List"
      />
    </Fragment>
  );
};
