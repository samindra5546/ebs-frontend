import React, {Fragment} from "react";
import { createColumnHelper } from '@tanstack/react-table';
import {useVisaQuery} from "../../visa-api/visaQueryClient";
import {DeleteAction} from "../common/CustomVisaTableActions";
import {CustomVisaTableClient} from "../common/CustomVisaTableClient";

export const VisaSupplierListComponent = ({isSaveSuccess,setIsSaveSuccess}) => {
    const columnHelper = createColumnHelper();

    const { data, refetch } = useVisaQuery(
        ['visa-supplier-list'+isSaveSuccess],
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

    const VisaSupplierColumns = [
        columnHelper.accessor('supplierCode', {
            header: () => <span>Supplier Code</span>
        }),
        columnHelper.accessor('supplierName', {
            header: () => <span>Supplier Name</span>
        }),
        columnHelper.accessor('contactPerson', {
            header: () => <span>Contact Person</span>
        }),
        columnHelper.accessor('phone', {
            header: () => <span>Phone</span>
        }),
        columnHelper.accessor('email', {
            header: () => <span>Email Address</span>
        }),
        columnHelper.accessor('address', {
            header: () => <span>Address</span>
        }),
        columnHelper.accessor('countryName', {
            header: () => <span>Country</span>
        }),
        columnHelper.accessor('status', {
            header: () => <span>Status</span>,
            cell: (props) => (
                <>
                    {props.getValue() ? (
                        <div className="d-flex align-items-center">
                            <i className="fa fa-circle text-success me-1"></i> Active
                        </div>
                    ) : (
                        <div className="d-flex align-items-center">
                            <i className="fa fa-circle text-danger me-1"></i> Inactive
                        </div>
                    )}
                </>
            )
        }),
        columnHelper.accessor('visaSupplierId', {
            header: () => <span>Action</span>,
            cell: visaSupplierActionFn
        })
    ];

    return(
        <Fragment>
            <CustomVisaTableClient
                columns={VisaSupplierColumns}
                data={data}
                title="Service Wise Supplier List"
            />
        </Fragment>
    )
};