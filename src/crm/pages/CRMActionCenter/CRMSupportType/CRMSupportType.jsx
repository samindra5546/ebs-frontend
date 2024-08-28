import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import useValidatedForm from '../../../../common/hooks/useValidatedForm';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import CustomTable from '../../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../../../utilities/helperUtils';
import useCrmCreate from '../../../hooks/useCrmCreate';
import useCrmDelete from '../../../hooks/useCrmDelete';
import useCrmUpdate from '../../../hooks/useCrmUpdate';

const CRMSupportType = () => {
  const [supportTypeIdForUpdate, setSupportTypeIdForUpdate] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region Support Type Forms
  const supportTypeSchema = yup
    .object()
    .shape({
      name: yup.string().trim().required('Support Type name is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(supportTypeSchema);

  const formInputs = [
    {
      name: 'name',
      label: 'Support Type Name',
      required: true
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

  //#region Support Type Queries
  const {
    data: { data: allSupportType = {} } = {},
    isLoading: allSupportTypeLoading,
    refetch: allSupportTypeRefetch
  } = useQuery(
    [
      `/api/SupportType/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: supportTypeForUpdate = {} } = {} } = useQuery(
    [`/api/SupportType/Get/${supportTypeIdForUpdate}`],
    {
      enabled: !!supportTypeIdForUpdate,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSupportTypeIdForUpdate('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Support Type Name'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode?.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={supportTypeIdForUpdate === row?.id}
                onClick={() => setSupportTypeIdForUpdate(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>

            <PermissionWrapper componentCode={FlightComponentCode?.Delete}>
              <button
                onClick={() => handleSupportTypeDelete(row?.id)}
                className="btn btn-danger shadow btn-xs sharp"
                title="Delete">
                <i className="fas fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];
  //#endregion

  //#region Support Type Mutations
  const {
    mutate: supportTypeCreateMutation,
    isLoading: supportTypeCreateLoading
  } = useCrmCreate({
    endpoint: '/api/SupportType/Add',
    onSuccess: () => {
      allSupportTypeRefetch();
      reset();
    }
  });

  const {
    mutate: supportTypeUpdateMutation,
    isLoading: supportTypeUpdateLoading
  } = useCrmUpdate({
    endpoint: '/api/SupportType/Update',
    onSuccess: () => {
      reset();
      setSupportTypeIdForUpdate(null);
      allSupportTypeRefetch();
    }
  });

  const { mutate: supportTypeDeleteMutation } = useCrmDelete({
    endpoint: '/api/SupportType/Delete',
    onSuccess: () => {
      allSupportTypeRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (supportTypeIdForUpdate) {
      data['id'] = supportTypeIdForUpdate;
      supportTypeUpdateMutation(data);
    } else {
      supportTypeCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setSupportTypeIdForUpdate(null);
    reset();
  };

  const handleSupportTypeDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    supportTypeDeleteMutation(id);
  };

  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Support Type" motherMenu="Action Center" />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode?.Add}
        updateComponentCode={FlightComponentCode?.Update}
        isUpdating={!!supportTypeForUpdate?.id}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {supportTypeForUpdate?.id ? 'Update' : 'Add'} Support Type
            </h4>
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
                onUpdateReset={() => setFormValues(supportTypeForUpdate)}
                isUpdating={!!supportTypeForUpdate?.id}
                isLoading={supportTypeCreateLoading || supportTypeUpdateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Support Type List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Support Type Name" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allSupportType?.data}
              tableLoading={allSupportTypeLoading}
            />

            <TablePagination
              totalPages={allSupportType?.totalPages}
              totalRecords={allSupportType?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default CRMSupportType;
