import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import ActiveStatusTableCell from '../../../common/components/TableComponents/ActiveStatusTableCell';
import SelectInputController from '../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../flight/components/Common/FormComponents/TextAreaInputController';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import flightAPI from '../../../flight/helpers/flightAPI';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useUrlPagination from '../../../flight/hooks/useUrlPagination';
import useValidatedForm from '../../../flight/hooks/useValidatedForm';
import { scrollToForm } from '../../../utilities/helperUtils';
import useInsuranceCreate from '../../hooks/useInsuranceCreate';
import useInsuranceDelete from '../../hooks/useInsuranceDelete';
import useInsuranceUpdate from '../../hooks/useInsuranceUpdate';

const InsuranceSupplier = () => {
  const [supplierIdForUpdate, setSupplierIdForUpdate] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region Insurance Supplier Forms
  const supplierSchema = yup
    .object({
      commonSupplierId: yup
        .number('Common Supplier is required')
        .required('Common Supplier is required')
        .transform((p, o) => (o === '' ? null : p)),
      remarks: yup.string().notRequired()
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
      required: true,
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

  //#region Insurance Supplier Queries
  const {
    data: { data: allInsuranceSupplier = {} } = {},
    isLoading: allInsuranceSupplierLoading,
    refetch: allInsuranceSupplierRefetch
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
      field: 'supplierCode'
    },
    {
      field: 'commonSupplierName',
      headerName: 'Supplier Name'
    },
    {
      field: 'contactPerson'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'email',
      headerName: 'Email Address'
    },
    {
      field: 'address'
    },
    {
      field: 'countryName',
      headerName: 'Country'
    },
    {
      field: 'remarks'
    },
    {
      field: 'status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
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

  //#region Insurance Supplier Mutations
  const { mutate: supplierCreateMutation, isLoading: supplierCreateLoading } =
    useInsuranceCreate({
      endpoint: '/api/Supplier/Add',
      onSuccess: () => {
        allInsuranceSupplierRefetch();
        reset();
      }
    });

  const { mutate: supplierUpdateMutation, isLoading: supplierUpdateLoading } =
    useInsuranceUpdate({
      endpoint: '/api/Supplier/Update',
      onSuccess: () => {
        reset();
        setSupplierIdForUpdate(null);
        allInsuranceSupplierRefetch();
      }
    });

  const { mutate: supplierDeleteMutation } = useInsuranceDelete({
    endpoint: '/api/Supplier/Delete',
    onSuccess: () => {
      allInsuranceSupplierRefetch();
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
      <PageTitle activeMenu="Insurance Supplier" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Insurance Supplier</h4>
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
          <h4 className="card-title">Insurance Supplier List</h4>
          <TableSearchBar placeholderText="Supplier Name" />
        </div>
        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={allInsuranceSupplier?.data}
            tableLoading={allInsuranceSupplierLoading}
          />

          <TablePagination
            totalPages={allInsuranceSupplier?.totalPages}
            totalRecords={allInsuranceSupplier?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default InsuranceSupplier;
