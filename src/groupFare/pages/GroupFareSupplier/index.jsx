import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import SelectInputController from '../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../flight/components/Common/FormComponents/TextAreaInputController';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useFlightCreate from '../../../flight/hooks/useFlightCreate';
import useFlightDelete from '../../../flight/hooks/useFlightDelete';
import useFlightUpdate from '../../../flight/hooks/useFlightUpdate';
import useUrlPagination from '../../../flight/hooks/useUrlPagination';
import useValidatedForm from '../../../flight/hooks/useValidatedForm';
import { scrollToForm } from '../../../utilities/helperUtils';
import flightAPI from '../../../flight/helpers/flightAPI';

const GroupFareSupplier = () => {
  const [supplierIdForUpdate, setSupplierIdForUpdate] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region Group Fare Supplier Forms
  const supplierSchema = yup
    .object({
      commonSupplierId: yup
        .number('Common Supplier is required')
        .required('Common Supplier is required')
        .transform((p, o) => (o === '' ? null : p)),
      remarks: yup
        .string()
        .trim()
        .required('Remarks required')
        .max(200, 'Remarks should be less than 200 characters')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(supplierSchema);

  const { data: { data: commonSuppliers = [] } = {} } = useQuery(
    ['/api/CommonSupplier/DropdownForSuppliers'],
    async () => {
      const { data } = await flightAPI(
        '/api/CommonSupplier/DropdownForSuppliers'
      );
      return data;
    }
  );

  const formInputs = [
    {
      name: 'commonSupplierId',
      label: 'Common Supplier',
      controller: SelectInputController,
      inputProps: {
        options: commonSuppliers
      }
    },
    {
      name: 'remarks',
      controller: TextAreaInputController
    }
  ];

  const setFormValues = (data) => {
    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  //#region Group Fare Supplier Queries
  const {
    data: { data: allGroupFareSupplier = {} } = {},
    isLoading: allGroupFareSupplierLoading,
    refetch: allGroupFareSupplierRefetch
  } = useQuery(
    [
      `/api/Supplier/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: supplierForUpdate = {} } = {} } = useQuery(
    [`/api/Supplier/Get/${supplierIdForUpdate}`],
    {
      enabled: !!supplierIdForUpdate,
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'commonSupplierName',
      headerName: 'Supplier Name'
    },
    {
      field: 'remarks'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-warning shadow btn-xs sharp me-1"
              title="Edit"
              onClick={() => setSupplierIdForUpdate(row?.id)}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              onClick={() => handleSupplierDelete(row?.id)}
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete">
              <i className="fas fa-trash"></i>
            </button>
          </div>
        );
      }
    }
  ];
  //#endregion

  //#region Group Fare Supplier Mutations
  const { mutate: supplierCreateMutation, isLoading: supplierCreateLoading } =
    useFlightCreate({
      endpoint: '/api/Supplier/Add',
      onSuccess: () => {
        allGroupFareSupplierRefetch();
        reset();
      }
    });

  const { mutate: supplierUpdateMutation, isLoading: supplierUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/Supplier/Update',
      onSuccess: () => {
        reset();
        setSupplierIdForUpdate(null);
        allGroupFareSupplierRefetch();
      }
    });

  const { mutate: supplierDeleteMutation } = useFlightDelete({
    endpoint: '/api/Supplier/Delete',
    onSuccess: () => {
      allGroupFareSupplierRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (supplierIdForUpdate) {
      data['id'] = supplierIdForUpdate;
      supplierUpdateMutation(data);
    } else {
      supplierCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setSupplierIdForUpdate(null);
    reset();
  };

  const handleSupplierDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    supplierDeleteMutation(id);
  };

  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Group Fare Supplier" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Group Fare Supplier</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <SimpleFormBuilder
              isSingleColumn
              control={control}
              formInputs={formInputs}
            />
            <SimpleFormActions
              isSingleColumn
              onFormReset={handleFormReset}
              onUpdateReset={() => setFormValues(supplierForUpdate)}
              isUpdating={!!supplierForUpdate?.id}
              isLoading={supplierCreateLoading || supplierUpdateLoading}
            />
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Group Fare Supplier List</h4>
          <TableSearchBar placeholderText="Supplier Name" />
        </div>
        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={allGroupFareSupplier?.data}
            tableLoading={allGroupFareSupplierLoading}
          />

          <TablePagination
            totalPages={allGroupFareSupplier?.totalPages}
            totalRecords={allGroupFareSupplier?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default GroupFareSupplier;






